using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

static class Installer
{
    internal const string Launcher = "DanShuFen.exe";
    const string AppMutex = @"Local\ShuFenDanWindowsDesktop";
    const ulong Trailer = 0x31544F4F42534644;

    [STAThread]
    static int Main(string[] args)
    {
        AppContext.SetSwitch("Switch.System.IO.UseLegacyPathHandling", false);
        AppContext.SetSwitch("Switch.System.IO.BlockLongPaths", false);
        var root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "ShuFenDan");
        var desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
        if (args.Length == 2 && args[0] == "--verify-install")
        {
            try { Install(Path.GetFullPath(args[1]), Path.GetFullPath(args[1]), null); return 0; }
            catch (Exception error) { File.WriteAllText(Path.Combine(args[1], "install-error.txt"), error.ToString()); return 1; }
        }
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new SetupWindow(root, desktop));
        return 0;
    }

    internal static string ResolveInstallRoot(string location)
    {
        var path = Environment.ExpandEnvironmentVariables(location.Trim());
        if (path.Length < 3 || !char.IsLetter(path[0]) || path[1] != ':' || (path[2] != '\\' && path[2] != '/'))
            throw new ArgumentException("请选择本地磁盘上的安装文件夹，或输入完整路径。");
        var fullPath = Path.GetFullPath(path);
        var root = fullPath.TrimEnd(Path.DirectorySeparatorChar);
        var drive = Path.GetPathRoot(fullPath);
        if (root.Length <= drive.Length || !Directory.Exists(drive))
            throw new ArgumentException("请选择磁盘里的文件夹，例如 D:\\ShuFenDan。");
        return root;
    }

    static void CheckDestination(string root, string installed)
    {
        if (!Directory.Exists(root)) return;
        if ((File.GetAttributes(root) & FileAttributes.ReparsePoint) != 0)
            throw new InvalidOperationException("请选择实际的文件夹作为安装目录。");
        var installedApp = Directory.Exists(installed) && (File.GetAttributes(installed) & FileAttributes.ReparsePoint) == 0 &&
            File.Exists(Path.Combine(installed, Launcher)) && File.Exists(Path.Combine(installed, "desktop-start.mjs"));
        var data = Path.Combine(root, "data");
        if (!installedApp && (Directory.Exists(installed) || File.Exists(installed) || Directory.Exists(data) || File.Exists(data)))
            throw new InvalidOperationException("此目录已有其他应用的 app 或 data 文件夹。请选择其他目录，或新建一个文件夹。");
    }

    internal static void Install(string root, string desktop, IProgress<int> progress)
    {
        root = ResolveInstallRoot(root);
        bool first;
        using (var instance = new Mutex(true, AppMutex, out first))
        {
            if (!first) throw new InvalidOperationException("请先关闭蛋淑芬再安装。");
            var staging = Path.Combine(root, "s-" + Guid.NewGuid().ToString("N").Substring(0, 8));
            var installed = Path.Combine(root, "app");
            var backup = staging + "-previous";
            CheckDestination(root, installed);
            Directory.CreateDirectory(staging);
            try
            {
                using (var file = File.OpenRead(Application.ExecutablePath))
                using (var reader = new BinaryReader(file))
                {
                    file.Position = file.Length - 24;
                    var applicationSize = reader.ReadInt64();
                    var desktopSize = reader.ReadInt64();
                    if (reader.ReadUInt64() != Trailer || applicationSize <= 0 || desktopSize <= 0 ||
                        applicationSize > file.Length - 24 - desktopSize)
                        throw new InvalidDataException("安装文件不完整，请重新下载。");
                    var applicationStart = file.Length - 24 - desktopSize - applicationSize;
                    Extract(file, applicationStart, applicationSize, staging, progress, 92);
                    Extract(file, applicationStart + applicationSize, desktopSize, staging, null, 0);
                }
                if (progress != null) progress.Report(95);
                CheckRuntime(staging);
                if (Directory.Exists(installed)) Directory.Move(installed, backup);
                try
                {
                    Directory.Move(staging, installed);
                    SaveShortcut(desktop, installed);
                }
                catch
                {
                    if (Directory.Exists(installed)) Directory.Move(installed, staging);
                    if (Directory.Exists(backup)) Directory.Move(backup, installed);
                    throw;
                }
                if (progress != null) progress.Report(100);
            }
            finally
            {
                DeleteTemporary(staging);
            }
            DeleteTemporary(backup);
        }
    }

    static void Extract(FileStream file, long start, long length, string directory, IProgress<int> progress, int maximum)
    {
        var prefix = Path.GetFullPath(directory) + Path.DirectorySeparatorChar;
        using (var zip = new ZipArchive(new PackageSlice(file, start, length), ZipArchiveMode.Read))
        {
            var index = 0;
            var count = zip.Entries.Count;
            foreach (var entry in zip.Entries)
            {
                var path = Path.GetFullPath(Path.Combine(prefix, entry.FullName));
                if (!path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase)) throw new InvalidDataException("安装包文件路径无效。");
                if (entry.Name.Length == 0) Directory.CreateDirectory(ExtendedPath(path));
                else
                {
                    Directory.CreateDirectory(ExtendedPath(Path.GetDirectoryName(path)));
                    var destination = ExtendedPath(path);
                    using (var source = entry.Open())
                    using (var target = File.Create(destination)) source.CopyTo(target);
                    if (new FileInfo(destination).Length != entry.Length) throw new InvalidDataException("文件解包失败。");
                }
                index++;
                if (progress != null && index % 50 == 0) progress.Report(index * maximum / count);
            }
        }
    }

    static int Run(string path, string args)
    {
        using (var process = Process.Start(new ProcessStartInfo(path, args) { UseShellExecute = false, CreateNoWindow = true }))
        {
            process.WaitForExit();
            return process.ExitCode;
        }
    }

    static void CheckRuntime(string app)
    {
        var launcher = Path.Combine(app, Launcher);
        if (Run(launcher, "--check-webview") == 0) return;
        Run(Path.Combine(app, "MicrosoftEdgeWebview2Setup.exe"), "/silent /install");
        if (Run(launcher, "--check-webview") != 0)
            throw new InvalidOperationException("Microsoft WebView2 安装未完成。请联网后重新运行安装程序。");
    }

    static void SaveShortcut(string desktop, string app)
    {
        Directory.CreateDirectory(desktop);
        var shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        dynamic shortcut = null;
        try
        {
            shortcut = ((dynamic)shell).CreateShortcut(Path.Combine(desktop, "蛋淑芬.lnk"));
            shortcut.TargetPath = Path.Combine(app, Launcher);
            shortcut.WorkingDirectory = app;
            shortcut.IconLocation = Path.Combine(app, Launcher) + ",0";
            shortcut.Description = "蛋淑芬 · 数学分析学习助手";
            shortcut.Save();
        }
        finally
        {
            if (shortcut != null) Marshal.FinalReleaseComObject(shortcut);
            Marshal.FinalReleaseComObject(shell);
        }
    }

    static void DeleteTemporary(string path)
    {
        path = ExtendedPath(path);
        try { if (Directory.Exists(path)) Directory.Delete(path, true); }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }

    static string ExtendedPath(string fullPath)
    {
        // The installer accepts absolute local paths, even when Windows long paths are disabled.
        return @"\\?\" + fullPath;
    }
}

sealed class SetupWindow : Form
{
    readonly string desktop;
    readonly Label note = new Label();
    readonly TextBox directory = new TextBox();
    readonly Button browse = new Button();
    readonly ProgressBar progress = new ProgressBar();
    readonly Button action = new Button();
    bool installing;
    string installedRoot;

    public SetupWindow(string root, string desktop)
    {
        this.desktop = desktop;
        Text = "安装蛋淑芬";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        Font = new Font("Microsoft YaHei UI", 10);
        BackColor = Color.FromArgb(247, 245, 252);
        ClientSize = new Size(552, 273);
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        Controls.Add(new Label { Text = "安装蛋淑芬", Location = new Point(27, 24), AutoSize = true,
            Font = new Font(Font.FontFamily, 19, FontStyle.Bold), ForeColor = Color.FromArgb(56, 31, 90) });
        Controls.Add(new Label { Text = "安装目录", Location = new Point(28, 75), AutoSize = true });
        directory.Text = root;
        directory.AccessibleName = "安装目录";
        directory.TabIndex = 0;
        directory.SetBounds(28, 101, 390, 30);
        browse.Text = "浏览…";
        browse.TabIndex = 1;
        browse.SetBounds(430, 99, 94, 32);
        browse.Click += (sender, e) => BrowseDirectory();
        note.Text = "安装完成后，双击桌面的「蛋淑芬」即可使用。";
        note.SetBounds(28, 144, 496, 43);
        progress.SetBounds(28, 192, 496, 12);
        action.Text = "安装";
        action.TabIndex = 2;
        action.SetBounds(401, 223, 123, 36);
        action.Click += async (sender, e) => await InstallAsync();
        Controls.AddRange(new Control[] { directory, browse, note, progress, action });
        AcceptButton = action;
    }

    void BrowseDirectory()
    {
        using (var dialog = new FolderBrowserDialog())
        {
            dialog.Description = "选择安装蛋淑芬的文件夹。可在目标磁盘上新建文件夹。";
            dialog.ShowNewFolderButton = true;
            if (Directory.Exists(directory.Text)) dialog.SelectedPath = directory.Text;
            if (dialog.ShowDialog(this) == DialogResult.OK) directory.Text = dialog.SelectedPath;
        }
    }

    async Task InstallAsync()
    {
        if (installedRoot != null)
        {
            Process.Start(Path.Combine(installedRoot, "app", Installer.Launcher));
            Close();
            return;
        }
        installing = true;
        directory.Enabled = browse.Enabled = false;
        action.Enabled = false;
        note.Text = "正在安装应用和本地模型，可能需要几分钟。";
        try
        {
            var root = Installer.ResolveInstallRoot(directory.Text);
            var update = new Progress<int>(value => progress.Value = value);
            await Task.Run(() => Installer.Install(root, desktop, update));
            installedRoot = root;
            note.Text = "安装完成。桌面已添加「蛋淑芬」快捷方式。";
            action.Text = "打开蛋淑芬";
        }
        catch (Exception error)
        {
            note.Text = error.Message;
            action.Text = "重试";
            progress.Value = 0;
        }
        finally
        {
            installing = false;
            action.Enabled = true;
            directory.Enabled = browse.Enabled = installedRoot == null;
        }
    }

    protected override void OnFormClosing(FormClosingEventArgs e)
    {
        if (installing) e.Cancel = true;
        base.OnFormClosing(e);
    }
}

sealed class PackageSlice : Stream
{
    readonly Stream file;
    readonly long start;
    readonly long length;
    long position;

    public PackageSlice(Stream file, long start, long length) { this.file = file; this.start = start; this.length = length; }
    public override bool CanRead { get { return true; } }
    public override bool CanWrite { get { return false; } }
    public override bool CanSeek { get { return true; } }
    public override long Length { get { return length; } }
    public override long Position { get { return position; } set { Seek(value, SeekOrigin.Begin); } }
    public override int Read(byte[] data, int offset, int count)
    {
        file.Position = start + position;
        int bytes = file.Read(data, offset, (int)Math.Min(count, length - position));
        position += bytes;
        return bytes;
    }
    public override long Seek(long offset, SeekOrigin origin)
    {
        long value = offset + (origin == SeekOrigin.Begin ? 0 : origin == SeekOrigin.End ? length : position);
        if (value < 0 || value > length) throw new IOException("安装包文件位置无效。");
        return position = value;
    }
    public override void Flush() { }
    public override void SetLength(long value) { throw new NotSupportedException(); }
    public override void Write(byte[] data, int offset, int count) { throw new NotSupportedException(); }
}
