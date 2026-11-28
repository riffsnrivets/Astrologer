using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Astrologer Uninstaller")]
[assembly: AssemblyCompany("Riffs & Rivets")]
[assembly: AssemblyProduct("Astrologer")]
[assembly: AssemblyVersion("2.0.0.0")]

namespace AstrologerInstaller
{
    static class UninstallerProgram
    {
        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            DialogResult confirm = MessageBox.Show(
                "Are you sure you want to uninstall Astrologer from your computer?\n\n(Your saved chart profiles and AI reading archive will be preserved.)",
                "Astrologer — Uninstall (Riffs & Rivets)",
                MessageBoxButtons.YesNo,
                MessageBoxIcon.Question
            );
            if (confirm != DialogResult.Yes)
                return;

            string installDir = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);

            try
            {
                string desktopLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "Astrologer.lnk");
                if (File.Exists(desktopLnk)) File.Delete(desktopLnk);

                string startMenuLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Astrologer.lnk");
                if (File.Exists(startMenuLnk)) File.Delete(startMenuLnk);

                Registry.CurrentUser.DeleteSubKeyTree(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\Astrologer", false);
            }
            catch { }

            try
            {
                ProcessStartInfo psi = new ProcessStartInfo("cmd.exe",
                    "/C timeout /t 2 /nobreak >nul & rmdir /s /q \"" + installDir + "\"");
                psi.WindowStyle = ProcessWindowStyle.Hidden;
                psi.CreateNoWindow = true;
                Process.Start(psi);
            }
            catch { }

            MessageBox.Show(
                "Astrologer has been successfully uninstalled.",
                "Astrologer — Riffs & Rivets",
                MessageBoxButtons.OK,
                MessageBoxIcon.Information
            );
        }
    }
}
