using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Astrologer Setup")]
[assembly: AssemblyDescription("Astrologer v2.0 Installer — Riffs & Rivets")]
[assembly: AssemblyCompany("Riffs & Rivets")]
[assembly: AssemblyProduct("Astrologer")]
[assembly: AssemblyCopyright("Copyright © Riffs & Rivets — Inspired by People, Made for Solutions")]
[assembly: AssemblyVersion("2.0.0.0")]
[assembly: AssemblyFileVersion("2.0.0.0")]

namespace AstrologerInstaller
{
    public class SetupForm : Form
    {
        private TextBox txtPath;
        private Button btnBrowse;
        private CheckBox chkDesktop;
        private CheckBox chkStartMenu;
        private CheckBox chkLaunch;
        private ProgressBar progressBar;
        private Label lblStatus;
        private Button btnInstall;
        private Button btnCancel;
        private bool isInstalling = false;
        private bool installFinished = false;
        private string installedExePath = "";

        public SetupForm()
        {
            this.Text = "Astrologer v2.0 Kurulumu — Riffs & Rivets";
            this.ClientSize = new Size(560, 415);
            this.FormBorderStyle = FormBorderStyle.FixedDialog;
            this.MaximizeBox = false;
            this.StartPosition = FormStartPosition.CenterScreen;
            this.BackColor = Color.FromArgb(11, 16, 32);
            this.ForeColor = Color.FromArgb(241, 245, 249);
            this.Font = new Font("Segoe UI", 9.5f, FontStyle.Regular);

            try
            {
                this.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            }
            catch { }

            BuildUI();
        }

        private void BuildUI()
        {
            Panel header = new Panel();
            header.Dock = DockStyle.Top;
            header.Height = 104;
            header.BackColor = Color.FromArgb(17, 25, 48);
            this.Controls.Add(header);

            PictureBox picIcon = new PictureBox();
            picIcon.Size = new Size(72, 72);
            picIcon.Location = new Point(22, 16);
            picIcon.SizeMode = PictureBoxSizeMode.Zoom;
            try
            {
                Stream iconStream = Assembly.GetExecutingAssembly().GetManifestResourceStream("AppIcon.png");
                if (iconStream != null)
                    picIcon.Image = Image.FromStream(iconStream);
            }
            catch { }
            header.Controls.Add(picIcon);

            Label lblTitle = new Label();
            lblTitle.Text = "Astrologer v2.0";
            lblTitle.Font = new Font("Segoe UI", 17f, FontStyle.Bold);
            lblTitle.ForeColor = Color.FromArgb(248, 250, 252);
            lblTitle.AutoSize = true;
            lblTitle.Location = new Point(108, 16);
            header.Controls.Add(lblTitle);

            Label lblStudio = new Label();
            lblStudio.Text = "Riffs & Rivets Studio — \"Inspired by People, Made for Solutions\"";
            lblStudio.Font = new Font("Segoe UI", 9.25f, FontStyle.Italic);
            lblStudio.ForeColor = Color.FromArgb(251, 191, 36);
            lblStudio.AutoSize = true;
            lblStudio.Location = new Point(110, 50);
            header.Controls.Add(lblStudio);

            Label lblDesc = new Label();
            lblDesc.Text = "Swiss Ephemeris • Natal, Transit, Progressed, Sinastri & Gemini AI Stüdyosu";
            lblDesc.Font = new Font("Segoe UI", 8.75f, FontStyle.Regular);
            lblDesc.ForeColor = Color.FromArgb(148, 163, 184);
            lblDesc.AutoSize = true;
            lblDesc.Location = new Point(110, 73);
            header.Controls.Add(lblDesc);

            Label lblDir = new Label();
            lblDir.Text = "Kurulum Klasörü (Install Location):";
            lblDir.AutoSize = true;
            lblDir.ForeColor = Color.FromArgb(203, 213, 225);
            lblDir.Location = new Point(24, 122);
            this.Controls.Add(lblDir);

            string defaultDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                @"Programs\Astrologer"
            );

            txtPath = new TextBox();
            txtPath.Text = defaultDir;
            txtPath.Location = new Point(24, 146);
            txtPath.Size = new Size(416, 27);
            txtPath.BackColor = Color.FromArgb(20, 30, 56);
            txtPath.ForeColor = Color.FromArgb(241, 245, 249);
            txtPath.BorderStyle = BorderStyle.FixedSingle;
            this.Controls.Add(txtPath);

            btnBrowse = new Button();
            btnBrowse.Text = "Gözat...";
            btnBrowse.Location = new Point(448, 144);
            btnBrowse.Size = new Size(88, 29);
            StyleSecondaryButton(btnBrowse);
            btnBrowse.Click += OnBrowseClick;
            this.Controls.Add(btnBrowse);

            chkDesktop = new CheckBox();
            chkDesktop.Text = "Masaüstüne Astrologer kısayolu oluştur (Create Desktop Shortcut)";
            chkDesktop.Checked = true;
            chkDesktop.AutoSize = true;
            chkDesktop.Location = new Point(24, 190);
            chkDesktop.ForeColor = Color.FromArgb(226, 232, 240);
            this.Controls.Add(chkDesktop);

            chkStartMenu = new CheckBox();
            chkStartMenu.Text = "Başlat Menüsüne ekle (Add to Windows Start Menu)";
            chkStartMenu.Checked = true;
            chkStartMenu.AutoSize = true;
            chkStartMenu.Location = new Point(24, 220);
            chkStartMenu.ForeColor = Color.FromArgb(226, 232, 240);
            this.Controls.Add(chkStartMenu);

            chkLaunch = new CheckBox();
            chkLaunch.Text = "Kurulum tamamlandığında Astrologer'ı başlat";
            chkLaunch.Checked = true;
            chkLaunch.AutoSize = true;
            chkLaunch.Location = new Point(24, 250);
            chkLaunch.ForeColor = Color.FromArgb(226, 232, 240);
            this.Controls.Add(chkLaunch);

            lblStatus = new Label();
            lblStatus.Text = "Kuruluma hazır.";
            lblStatus.AutoSize = false;
            lblStatus.Size = new Size(512, 22);
            lblStatus.Location = new Point(24, 292);
            lblStatus.ForeColor = Color.FromArgb(148, 163, 184);
            this.Controls.Add(lblStatus);

            progressBar = new ProgressBar();
            progressBar.Location = new Point(24, 318);
            progressBar.Size = new Size(512, 20);
            progressBar.Minimum = 0;
            progressBar.Maximum = 100;
            this.Controls.Add(progressBar);

            btnInstall = new Button();
            btnInstall.Text = "Kur (Install)";
            btnInstall.Location = new Point(320, 358);
            btnInstall.Size = new Size(116, 36);
            btnInstall.FlatStyle = FlatStyle.Flat;
            btnInstall.FlatAppearance.BorderSize = 0;
            btnInstall.BackColor = Color.FromArgb(99, 102, 241);
            btnInstall.ForeColor = Color.White;
            btnInstall.Font = new Font("Segoe UI", 9.75f, FontStyle.Bold);
            btnInstall.Cursor = Cursors.Hand;
            btnInstall.Click += OnInstallClick;
            this.Controls.Add(btnInstall);

            btnCancel = new Button();
            btnCancel.Text = "İptal";
            btnCancel.Location = new Point(444, 358);
            btnCancel.Size = new Size(92, 36);
            StyleSecondaryButton(btnCancel);
            btnCancel.Click += (s, e) => { if (!isInstalling) this.Close(); };
            this.Controls.Add(btnCancel);
        }

        private void StyleSecondaryButton(Button btn)
        {
            btn.FlatStyle = FlatStyle.Flat;
            btn.FlatAppearance.BorderColor = Color.FromArgb(51, 65, 85);
            btn.FlatAppearance.BorderSize = 1;
            btn.BackColor = Color.FromArgb(30, 41, 59);
            btn.ForeColor = Color.FromArgb(226, 232, 240);
            btn.Cursor = Cursors.Hand;
        }

        private void OnBrowseClick(object sender, EventArgs e)
        {
            using (FolderBrowserDialog dlg = new FolderBrowserDialog())
            {
                dlg.Description = "Astrologer kurulum klasörünü seçin:";
                dlg.SelectedPath = txtPath.Text;
                if (dlg.ShowDialog(this) == DialogResult.OK)
                {
                    string chosen = dlg.SelectedPath;
                    if (!chosen.EndsWith("Astrologer", StringComparison.OrdinalIgnoreCase))
                        chosen = Path.Combine(chosen, "Astrologer");
                    txtPath.Text = chosen;
                }
            }
        }

        private void OnInstallClick(object sender, EventArgs e)
        {
            if (installFinished)
            {
                if (chkLaunch.Checked && File.Exists(installedExePath))
                {
                    try
                    {
                        ProcessStartInfo psi = new ProcessStartInfo(installedExePath);
                        psi.WorkingDirectory = Path.GetDirectoryName(installedExePath);
                        Process.Start(psi);
                    }
                    catch { }
                }
                this.Close();
                return;
            }

            string targetDir = txtPath.Text.Trim();
            if (string.IsNullOrEmpty(targetDir))
                return;

            isInstalling = true;
            btnInstall.Enabled = false;
            btnCancel.Enabled = false;
            btnBrowse.Enabled = false;
            txtPath.ReadOnly = true;

            bool makeDesktop = chkDesktop.Checked;
            bool makeStartMenu = chkStartMenu.Checked;

            Thread worker = new Thread(() => RunInstallation(targetDir, makeDesktop, makeStartMenu));
            worker.IsBackground = true;
            worker.Start();
        }

        private void UpdateProgress(int pct, string msg)
        {
            if (this.InvokeRequired)
            {
                this.BeginInvoke(new Action(() => UpdateProgress(pct, msg)));
                return;
            }
            progressBar.Value = Math.Max(0, Math.Min(100, pct));
            lblStatus.Text = msg;
        }

        private void RunInstallation(string targetDir, bool makeDesktop, bool makeStartMenu)
        {
            try
            {
                UpdateProgress(4, "Hedef klasör hazırlanıyor...");
                Directory.CreateDirectory(targetDir);

                Stream payloadStream = Assembly.GetExecutingAssembly().GetManifestResourceStream("AstrologerPayload.zip");
                if (payloadStream == null)
                    throw new Exception("Kurulum paketi kaynagi (AstrologerPayload.zip) bulunamadi.");

                using (ZipArchive archive = new ZipArchive(payloadStream, ZipArchiveMode.Read))
                {
                    int total = Math.Max(1, archive.Entries.Count);
                    int current = 0;
                    foreach (ZipArchiveEntry entry in archive.Entries)
                    {
                        current++;
                        string fullDest = Path.GetFullPath(Path.Combine(targetDir, entry.FullName));
                        if (!fullDest.StartsWith(Path.GetFullPath(targetDir), StringComparison.OrdinalIgnoreCase))
                            continue;

                        if (string.IsNullOrEmpty(entry.Name))
                        {
                            Directory.CreateDirectory(fullDest);
                        }
                        else
                        {
                            Directory.CreateDirectory(Path.GetDirectoryName(fullDest));
                            entry.ExtractToFile(fullDest, true);
                        }

                        if (current % 15 == 0 || current == total)
                        {
                            int pct = 5 + (int)((current * 85.0) / total);
                            UpdateProgress(pct, "Dosyalar çıkarılıyor (" + current + " / " + total + ")...");
                        }
                    }
                }

                string exePath = Path.Combine(targetDir, "Astrologer.exe");
                string uninstallPath = Path.Combine(targetDir, "Uninstall_Astrologer.exe");
                installedExePath = exePath;

                UpdateProgress(93, "Kısayollar ve Windows kaydı oluşturuluyor...");
                if (makeDesktop)
                {
                    string deskLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "Astrologer.lnk");
                    CreateShortcut(deskLnk, exePath, targetDir, "Astrologer — Riffs & Rivets");
                }
                if (makeStartMenu)
                {
                    string startLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Astrologer.lnk");
                    CreateShortcut(startLnk, exePath, targetDir, "Astrologer — Riffs & Rivets");
                }

                RegisterUninstaller(targetDir, exePath, uninstallPath);

                this.BeginInvoke(new Action(() =>
                {
                    isInstalling = false;
                    installFinished = true;
                    progressBar.Value = 100;
                    lblStatus.ForeColor = Color.FromArgb(52, 211, 153);
                    lblStatus.Text = "✓ Kurulum başarıyla tamamlandı!";
                    btnInstall.Text = "Bitir (Finish)";
                    btnInstall.BackColor = Color.FromArgb(16, 185, 129);
                    btnInstall.Enabled = true;
                }));
            }
            catch (Exception ex)
            {
                this.BeginInvoke(new Action(() =>
                {
                    isInstalling = false;
                    lblStatus.ForeColor = Color.FromArgb(248, 113, 113);
                    lblStatus.Text = "Hata: " + ex.Message;
                    btnInstall.Enabled = true;
                    btnCancel.Enabled = true;
                    MessageBox.Show(this, "Kurulum sırasında bir hata oluştu:\n\n" + ex.Message, "Kurulum Hatası", MessageBoxButtons.OK, MessageBoxIcon.Error);
                }));
            }
        }

        private static void CreateShortcut(string shortcutPath, string targetExe, string workDir, string description)
        {
            try
            {
                Type shellType = Type.GetTypeFromProgID("WScript.Shell");
                dynamic shell = Activator.CreateInstance(shellType);
                dynamic lnk = shell.CreateShortcut(shortcutPath);
                lnk.TargetPath = targetExe;
                lnk.WorkingDirectory = workDir;
                lnk.IconLocation = targetExe + ",0";
                lnk.Description = description;
                lnk.Save();
            }
            catch { }
        }

        private static void RegisterUninstaller(string installDir, string exePath, string uninstallPath)
        {
            try
            {
                using (RegistryKey key = Registry.CurrentUser.CreateSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\Astrologer"))
                {
                    if (key != null)
                    {
                        key.SetValue("DisplayName", "Astrologer");
                        key.SetValue("DisplayVersion", "2.0.0");
                        key.SetValue("Publisher", "Riffs & Rivets");
                        key.SetValue("DisplayIcon", exePath);
                        key.SetValue("InstallLocation", installDir);
                        key.SetValue("UninstallString", "\"" + uninstallPath + "\"");
                        key.SetValue("NoModify", 1, RegistryValueKind.DWord);
                        key.SetValue("NoRepair", 1, RegistryValueKind.DWord);
                    }
                }
            }
            catch { }
        }
    }

    static class SetupProgram
    {
        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new SetupForm());
        }
    }
}
