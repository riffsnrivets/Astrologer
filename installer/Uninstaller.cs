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
                "Astrologer uygulamasini bilgisayarinizdan kaldirmak istediginize emin misiniz?\n\n(Kayitli harita profilleriniz ve AI yorum arsiviniz korunacaktir.)",
                "Astrologer — Kaldir (Riffs & Rivets)",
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

            // Self-delete install directory via delayed cmd after process exits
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
                "Astrologer basariyla kaldirildi.",
                "Astrologer — Riffs & Rivets",
                MessageBoxButtons.OK,
                MessageBoxIcon.Information
            );
        }
    }
}
