using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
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
        using (var instance = new Mutex(true, InstanceName, out first))
        {
            if (!first)
            {
                MessageBox.Show("蛋淑芬已经打开。", "蛋淑芬", MessageBoxButtons.OK, MessageBoxIcon.Information);
                return 0;
            }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new StudyWindow());
        }
        return 0;
    }
}

sealed class StudyWindow : Form
{
    const string Origin = "http://127.0.0.1:4273";
    readonly Label message = new Label();
    readonly WebView2 view = new WebView2();
    Process service;
    bool closing;

    public StudyWindow()
    {
        AutoScaleDimensions = new SizeF(96, 96);
        AutoScaleMode = AutoScaleMode.Dpi;
        Text = "蛋淑芬";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.FromArgb(247, 245, 252);
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(1200, 790);
        MinimumSize = new Size(500, 460);
        message.Dock = DockStyle.Fill;
        message.TextAlign = ContentAlignment.MiddleCenter;
        message.Font = new Font("Microsoft YaHei UI", 14);
        message.ForeColor = Color.FromArgb(60, 36, 88);
        message.Text = "正在打开蛋淑芬…";
        view.Dock = DockStyle.Fill;
        view.Visible = false;
        Controls.Add(view);
        Controls.Add(message);
        Shown += async (sender, e) => await OpenAsync();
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
            var ready = new TaskCompletionSource<bool>();
            service = new Process { StartInfo = start, EnableRaisingEvents = true };
            service.OutputDataReceived += (sender, e) => {
                if (e.Data == "Shufendan: " + Origin + "/#ai") ready.TrySetResult(true);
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
            view.CoreWebView2.Navigate(Origin + "/#ai");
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
        closing = true;
        StopService();
        base.OnFormClosing(e);
    }
}
