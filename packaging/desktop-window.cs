using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class DesktopWindow
{
    internal const string InstanceName = @"Local\ShuFenDanWindowsDesktop";

    [STAThread]
    static int Main(string[] args)
    {
        if (args.Length == 1 && args[0] == "--check-webview")
        {
            try { return string.IsNullOrEmpty(CoreWebView2Environment.GetAvailableBrowserVersionString()) ? 1 : 0; }
            catch { return 1; }
        }
        bool first;
        using (var activation = new EventWaitHandle(false, EventResetMode.AutoReset, InstanceName + "Activate"))
        using (var instance = new Mutex(true, InstanceName, out first))
        {
            if (!first)
            {
                activation.Set();
                return 0;
            }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            using (var window = new StudyWindow(activation)) Application.Run(window);
        }
        return 0;
    }
}

sealed class StudyWindow : Form
{
    const string Origin = "http://127.0.0.1:4273";
    readonly Label message = new Label();
    readonly WebView2 view = new WebView2();
    readonly NotifyIcon tray = new NotifyIcon();
    readonly ContextMenuStrip trayMenu = new ContextMenuStrip();
    readonly ToolStripMenuItem activeTaskItem = new ToolStripMenuItem();
    readonly ToolStripMenuItem recentMenu = new ToolStripMenuItem("最近使用");
    readonly HttpClient localClient = new HttpClient(new HttpClientHandler { UseProxy = false }) { Timeout = TimeSpan.FromSeconds(2) };
    readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = 12000 };
    readonly string desktopToken = Guid.NewGuid().ToString("N");
    readonly RegisteredWaitHandle activationRegistration;
    TrayEntry activeTask;
    TrayEntry[] recent = new TrayEntry[0];
    FormWindowState visibleState = FormWindowState.Maximized;
    bool exitInProgress;
    Process service;
    bool closing;

    public sealed class TrayEntry
    {
        public string Label { get; set; }
        public string Target { get; set; }
    }

    public sealed class TrayState
    {
        public string Type { get; set; }
        public TrayEntry Task { get; set; }
        public TrayEntry[] Recent { get; set; }
    }

    public StudyWindow(EventWaitHandle activation)
    {
        AutoScaleDimensions = new SizeF(96, 96);
        AutoScaleMode = AutoScaleMode.Dpi;
        Text = "蛋淑芬";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.FromArgb(247, 245, 252);
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(1200, 790);
        MinimumSize = new Size(500, 460);
        WindowState = FormWindowState.Maximized;
        message.Dock = DockStyle.Fill;
        message.TextAlign = ContentAlignment.MiddleCenter;
        message.Font = new Font("Microsoft YaHei UI", 14);
        message.ForeColor = Color.FromArgb(60, 36, 88);
        message.Text = "正在打开蛋淑芬…";
        view.Dock = DockStyle.Fill;
        view.Visible = false;
        Controls.Add(view);
        Controls.Add(message);
        CreateTray();
        // Create the handle before registering the waiter so a launch during startup can wake this window.
        var handle = Handle;
        activationRegistration = ThreadPool.RegisterWaitForSingleObject(activation, (state, timedOut) => {
            try { BeginInvoke((Action)RestoreWindow); }
            catch (InvalidOperationException) { }
        }, null, Timeout.Infinite, false);
        Shown += async (sender, e) => await OpenAsync();
    }

    void CreateTray()
    {
        trayMenu.Items.Add("打开蛋淑芬", null, (sender, e) => RestoreWindow());
        activeTaskItem.Visible = false;
        activeTaskItem.Click += async (sender, e) => {
            var task = await RefreshTaskAsync();
            if (task != null) OpenTarget(task.Target);
            else RestoreWindow();
        };
        trayMenu.Items.Add(activeTaskItem);
        trayMenu.Items.Add("新对话", null, (sender, e) => OpenTarget("/chat"));
        trayMenu.Items.Add(recentMenu);
        var quick = new ToolStripMenuItem("快速进入");
        quick.DropDownItems.Add("读讲义", null, (sender, e) => OpenTarget("#ai/reading"));
        quick.DropDownItems.Add("日历", null, (sender, e) => OpenTarget("#calendar"));
        quick.DropDownItems.Add("任务看板", null, (sender, e) => OpenTarget("#kanban"));
        trayMenu.Items.Add(quick);
        trayMenu.Items.Add(new ToolStripSeparator());
        trayMenu.Items.Add("退出", null, async (sender, e) => await ExitAsync());
        trayMenu.Opening += async (sender, e) => {
            UpdateRecentMenu();
            await RefreshTaskAsync();
        };
        tray.Icon = Icon;
        tray.Text = "蛋淑芬";
        tray.ContextMenuStrip = trayMenu;
        tray.MouseClick += (sender, e) => { if (e.Button == MouseButtons.Left) RestoreWindow(); };
        tray.Visible = true;
    }

    void UpdateRecentMenu()
    {
        while (recentMenu.DropDownItems.Count > 0) recentMenu.DropDownItems[0].Dispose();
        foreach (var entry in recent)
        {
            if (entry == null || string.IsNullOrWhiteSpace(entry.Label) || string.IsNullOrEmpty(entry.Target)) continue;
            var label = entry.Label.Length > 40 ? entry.Label.Substring(0, 40) + "…" : entry.Label;
            recentMenu.DropDownItems.Add(label.Replace("&", "&&"), null, (sender, e) => OpenTarget(entry.Target));
            if (recentMenu.DropDownItems.Count == 3) break;
        }
        recentMenu.Enabled = recentMenu.DropDownItems.Count > 0;
    }

    async Task<TrayEntry> RefreshTaskAsync()
    {
        try
        {
            using (var request = new HttpRequestMessage(HttpMethod.Get, Origin + "/api/desktop/activity"))
            {
                request.Headers.Add("X-Shufendan-Desktop", desktopToken);
                using (var response = await localClient.SendAsync(request))
                {
                    if (response.IsSuccessStatusCode)
                        activeTask = json.Deserialize<TrayState>(await response.Content.ReadAsStringAsync()).Task;
                }
            }
        }
        catch (HttpRequestException) { }
        catch (TaskCanceledException) { }
        if (!closing)
        {
            activeTaskItem.Visible = activeTask != null;
            activeTaskItem.Text = activeTask == null ? "查看当前任务" : activeTask.Label + "  ·  查看";
        }
        return activeTask;
    }

    void RestoreWindow()
    {
        if (closing) return;
        if (!Visible) Show();
        if (WindowState == FormWindowState.Minimized) WindowState = visibleState;
        Activate();
        PostVisibility(true);
    }

    void OpenTarget(string target)
    {
        RestoreWindow();
        if (!closing && target != null && view.CoreWebView2 != null)
            view.CoreWebView2.PostWebMessageAsString("open:" + target);
    }

    void PostVisibility(bool visible)
    {
        if (view.CoreWebView2 != null) view.CoreWebView2.PostWebMessageAsString(visible ? "window:visible" : "window:hidden");
    }

    async Task ExitAsync()
    {
        if (exitInProgress || closing) return;
        exitInProgress = true;
        try
        {
            var task = await RefreshTaskAsync();
            if (task != null && MessageBox.Show("蛋淑芬还有任务进行中。退出会中断任务，确定退出吗？", "退出蛋淑芬",
                MessageBoxButtons.YesNo, MessageBoxIcon.Question, MessageBoxDefaultButton.Button2) != DialogResult.Yes) return;
            closing = true;
            tray.Visible = false;
            StopService();
            var running = service;
            if (running != null)
                await Task.Run(() => { try { running.WaitForExit(4000); } catch (InvalidOperationException) { } });
            Close();
        }
        finally { exitInProgress = false; }
    }

    async Task OpenAsync()
    {
        try
        {
            var app = AppDomain.CurrentDomain.BaseDirectory;
            var data = Path.Combine(Directory.GetParent(app.TrimEnd(Path.DirectorySeparatorChar)).FullName, "data");
            Directory.CreateDirectory(data);
            var start = new ProcessStartInfo(Path.Combine(app, @".local-runtime\node.exe"), "desktop-start.mjs");
            start.WorkingDirectory = app;
            start.UseShellExecute = false;
            start.CreateNoWindow = true;
            start.RedirectStandardInput = true;
            start.RedirectStandardOutput = true;
            start.RedirectStandardError = true;
            start.EnvironmentVariables["SHUFENDAN_PORT"] = "4273";
            start.EnvironmentVariables["SHUFENDAN_TUTOR_PORT"] = "4274";
            start.EnvironmentVariables["SHUFENDAN_TUTOR_DATA_DIR"] = Path.Combine(data, "tutor-workspace");
            start.EnvironmentVariables["SHUFENDAN_DESKTOP_TOKEN"] = desktopToken;
            var ready = new TaskCompletionSource<bool>();
            service = new Process { StartInfo = start, EnableRaisingEvents = true };
            service.OutputDataReceived += (sender, e) => {
                if (e.Data != null && e.Data.StartsWith("Shufendan: " + Origin + "/", StringComparison.Ordinal))
                    ready.TrySetResult(true);
            };
            service.Exited += (sender, e) => ready.TrySetResult(false);
            service.Start();
            service.BeginOutputReadLine();
            service.BeginErrorReadLine();

            var environment = await CoreWebView2Environment.CreateAsync(null, Path.Combine(data, "webview2"));
            if (closing) return;
            if (await Task.WhenAny(ready.Task, Task.Delay(15000)) != ready.Task || !await ready.Task)
                throw new InvalidOperationException("本地学习服务启动失败，请关闭其他蛋淑芬窗口后重试。");
            if (closing) return;
            await view.EnsureCoreWebView2Async(environment);
            if (closing) return;
            view.CoreWebView2.WebMessageReceived += (sender, e) => {
                if (!IsAppPage(e.Source)) return;
                try
                {
                    var state = json.Deserialize<TrayState>(e.WebMessageAsJson);
                    if (state != null && state.Type == "tray-recent") recent = state.Recent ?? new TrayEntry[0];
                }
                catch (ArgumentException) { }
                catch (InvalidOperationException) { }
            };
            view.CoreWebView2.NavigationCompleted += (sender, e) => {
                if (e.IsSuccess && !closing) PostVisibility(Visible && WindowState != FormWindowState.Minimized);
            };
            view.CoreWebView2.NavigationStarting += (sender, e) => {
                if (IsAppPage(e.Uri)) return;
                e.Cancel = true;
            };
            view.CoreWebView2.NewWindowRequested += (sender, e) => {
                e.Handled = true;
                if (IsAppPage(e.Uri)) view.CoreWebView2.Navigate(e.Uri);
                else if (Uri.IsWellFormedUriString(e.Uri, UriKind.Absolute))
                {
                    var link = new Uri(e.Uri);
                    if (link.Scheme == Uri.UriSchemeHttps || link.Scheme == Uri.UriSchemeHttp)
                    {
                        try { Process.Start(link.AbsoluteUri); }
                        catch (System.ComponentModel.Win32Exception) { }
                    }
                }
            };
            view.CoreWebView2.Navigate(Origin + "/#home");
            message.Visible = false;
            view.Visible = true;
        }
        catch (Exception error)
        {
            if (closing) return;
            StopService();
            message.Text = "无法打开蛋淑芬。\r\n" + error.Message;
        }
    }

    static bool IsAppPage(string address)
    {
        Uri url;
        return Uri.TryCreate(address, UriKind.Absolute, out url) && url.GetLeftPart(UriPartial.Authority) == Origin;
    }

    void StopService()
    {
        if (service == null) return;
        try { service.StandardInput.Dispose(); }
        catch (InvalidOperationException) { }
    }

    protected override void OnFormClosing(FormClosingEventArgs e)
    {
        if (!closing && e.CloseReason == CloseReason.UserClosing)
        {
            e.Cancel = true;
            PostVisibility(false);
            Hide();
            base.OnFormClosing(e);
            return;
        }
        closing = true;
        tray.Visible = false;
        StopService();
        base.OnFormClosing(e);
    }

    protected override void OnResize(EventArgs e)
    {
        base.OnResize(e);
        if (WindowState != FormWindowState.Minimized) visibleState = WindowState;
        if (!closing && Visible) PostVisibility(WindowState != FormWindowState.Minimized);
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing)
        {
            if (activationRegistration != null) activationRegistration.Unregister(null);
            tray.Dispose();
            trayMenu.Dispose();
            localClient.Dispose();
            if (service != null) service.Dispose();
        }
        base.Dispose(disposing);
    }
}
