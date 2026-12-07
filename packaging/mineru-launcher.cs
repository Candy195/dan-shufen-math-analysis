using System;
using System.Diagnostics;
using System.IO;
using System.Text;

internal static class MinerULauncher
{
    private static int Main(string[] args)
    {
        var directory = AppDomain.CurrentDomain.BaseDirectory;
        var python = Path.GetFullPath(Path.Combine(directory, "../deeptutor/runtimes/1.7.5-a3bbcc70b-x64/python/python.exe"));
        var runner = Path.Combine(directory, "mineru-runner.py");
        var arguments = new StringBuilder("-ISB -X utf8 ").Append(Quote(runner));
        foreach (var argument in args)
            arguments.Append(' ').Append(Quote(argument));

        try
        {
            using (var process = Process.Start(new ProcessStartInfo(python, arguments.ToString())
            {
                UseShellExecute = false,
                CreateNoWindow = true,
                RedirectStandardInput = true,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                StandardOutputEncoding = Encoding.UTF8,
                StandardErrorEncoding = Encoding.UTF8,
            }))
            {
                // The backend uses its inherited input pipe to watch for desktop shutdown.
                // MinerU is non-interactive and must start with a separate, closed input.
                process.StandardInput.Close();
                Console.OutputEncoding = new UTF8Encoding(false);
                process.OutputDataReceived += (_, e) => { if (e.Data != null) Console.WriteLine(e.Data); };
                process.ErrorDataReceived += (_, e) => { if (e.Data != null) Console.Error.WriteLine(e.Data); };
                process.BeginOutputReadLine();
                process.BeginErrorReadLine();
                process.WaitForExit();
                return process.ExitCode;
            }
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(error.Message);
            return 1;
        }
    }

    private static string Quote(string value)
    {
        var quoted = new StringBuilder("\"");
        var slashes = 0;
        foreach (var character in value)
        {
            if (character == '\\')
            {
                slashes += 1;
                continue;
            }
            quoted.Append('\\', character == '"' ? slashes * 2 + 1 : slashes);
            quoted.Append(character);
            slashes = 0;
        }
        return quoted.Append('\\', slashes * 2).Append('"').ToString();
    }
}
