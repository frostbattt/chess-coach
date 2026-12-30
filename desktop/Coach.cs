using System;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using System.Diagnostics;
using System.Threading;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal sealed class Coach : Form
{
#if PERSONAL
    const string ProfileFolder="Chess Coach";
#else
    const string ProfileFolder="Chess Coach Community";
#endif
    const string Host = "coach.invalid";
    const string Home = "https://coach.invalid/index.html";
    readonly WebView2 view = new WebView2();
    readonly bool test;
    readonly string root = AppDomain.CurrentDomain.BaseDirectory;
    readonly Label status = new Label { Dock=DockStyle.Fill, Text="Opening Chess Coach…", TextAlign=ContentAlignment.MiddleCenter };

    Coach(bool checking) {
        test=checking;
        Text="Chess Coach";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        Width=1260; Height=900; MinimumSize=new Size(400,540);
        StartPosition=FormStartPosition.CenterScreen;
        BackColor=Color.FromArgb(248,249,245);
        view.Dock=DockStyle.Fill;
        Controls.Add(view); Controls.Add(status); status.BringToFront();
        if(test){ShowInTaskbar=false;Opacity=0;}
        Shown+=Open;
    }
    bool fullscreen, f11Down;
    Rectangle previousBounds;
    FormWindowState previousState;
    void SetFullscreen(bool enabled){
        if(enabled==fullscreen)return;
        if(enabled){
            var screen=Screen.FromControl(this).Bounds;
            previousState=WindowState;
            previousBounds=WindowState==FormWindowState.Normal?Bounds:RestoreBounds;
            WindowState=FormWindowState.Normal;
            FormBorderStyle=FormBorderStyle.None;
            Bounds=screen;
        }else{
            WindowState=FormWindowState.Normal;
            FormBorderStyle=FormBorderStyle.Sizable;
            Bounds=previousBounds;
            WindowState=previousState;
        }
        fullscreen=enabled;
        ReportFullscreen();
    }
    void ReportFullscreen(){
        view.CoreWebView2.PostWebMessageAsString(fullscreen?"fullscreen:on":"fullscreen:off");
    }
    void Fail(string message){
        Environment.ExitCode=1;
        if(test)Console.Error.WriteLine(message);
        else MessageBox.Show(message,"Chess Coach",MessageBoxButtons.OK,MessageBoxIcon.Error);
        Close();
    }
    async void Open(object sender,EventArgs eventArgs){
        try {
            var assets=Path.Combine(root,"app");
            if(!File.Exists(Path.Combine(assets,"index.html")))throw new Exception("Extract the entire Chess Coach folder before launching the app.");
            string data=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),ProfileFolder,"WebView2");
#if !MIGRATE && !STATE
            if(test)data=Path.Combine(Path.GetTempPath(),"Coach-test-"+Guid.NewGuid().ToString("N"));
#endif
            var env=await CoreWebView2Environment.CreateAsync(null,data);
            await view.EnsureCoreWebView2Async(env);
            var core=view.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping(Host,assets,CoreWebView2HostResourceAccessKind.DenyCors);
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.IsStatusBarEnabled=false;
            core.Settings.IsPasswordAutosaveEnabled=false;
            core.Settings.IsGeneralAutofillEnabled=false;
            core.Settings.IsWebMessageEnabled=true;
            core.WebMessageReceived+=(s,e)=>{
                if(e.Source!=Home)return;
                switch(e.WebMessageAsJson){
                    case "\"fullscreen:toggle\"": SetFullscreen(!fullscreen);break;
                    case "\"fullscreen:exit\"": SetFullscreen(false);break;
                    case "\"fullscreen:query\"": ReportFullscreen();break;
                }
            };
            // WinForms forwards WebView2 accelerators through KeyDown.
            // Defer resizing until WebView2 has resumed processing events.
            view.KeyDown+=(s,e)=>{
                if(e.KeyData==Keys.F11){
                    e.Handled=true;
                    if(!f11Down)BeginInvoke(new Action(()=>SetFullscreen(!fullscreen)));
                    f11Down=true;
                }else if(e.KeyData==Keys.Escape&&fullscreen){
                    e.Handled=true;
                    BeginInvoke(new Action(()=>SetFullscreen(false)));
                }
            };
            view.KeyUp+=(s,e)=>{if(e.KeyCode==Keys.F11)f11Down=false;};
            Deactivate+=(s,e)=>{f11Down=false;};
            core.Settings.AreDefaultContextMenusEnabled=false;
            core.NavigationStarting+=(s,e)=>{
                Uri u;
                if(!Uri.TryCreate(e.Uri,UriKind.Absolute,out u)||u.Scheme!="https"||u.Host!=Host)e.Cancel=true;
            };
            core.NewWindowRequested+=(s,e)=>{
                e.Handled=true;
                Uri u;
                if(!Uri.TryCreate(e.Uri,UriKind.Absolute,out u)||u.Scheme!="https")return;
                if(u.Host=="lichess.org")Process.Start(new ProcessStartInfo(u.AbsoluteUri){UseShellExecute=true});
                if(u.Host==Host&&u.AbsolutePath=="/notices.txt")
                    Process.Start(new ProcessStartInfo(Path.Combine(assets,"notices.txt")){UseShellExecute=true});
            };
            core.NavigationCompleted+=(s,e)=>{
                if(!e.IsSuccess){Fail("Cannot open the local app. Extract all files and try again. "+e.WebErrorStatus);return;}
                status.Visible=false;
            };
#if SMOKE
            core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            core.WebResourceRequested+=(s,e)=>{
                var u=new Uri(e.Request.Uri);
                if((u.Scheme=="http"||u.Scheme=="https")&&u.Host!=Host)
                    e.Response=env.CreateWebResourceResponse(null,403,"Offline","");
            };
#endif
            core.Navigate(Home);
#if SMOKE
            if(test){
                for(int i=0;i<150;i++){
                    await System.Threading.Tasks.Task.Delay(200);
                    var result=await core.ExecuteScriptAsync("document.querySelector('nav') ? document.title : ''");
                    if(result=="\"Chess Coach\""){
                        var probe=File.ReadAllText(Path.Combine(root,"smoke-test.js"));
#if MIGRATE
                        var args=Environment.GetCommandLineArgs();
                        var payload=Convert.ToBase64String(File.ReadAllBytes(args[1]));
                        probe=probe.Replace("INPUT_DATA",payload).Replace("CHECK_ONLY",args.Length>2?"true":"false");
#endif
                        await core.ExecuteScriptAsync(probe);
                        for(int j=0;j<180;j++){
                            await System.Threading.Tasks.Task.Delay(250);
                            var answer=await core.ExecuteScriptAsync("window.testResult || ''");
                            if(answer=="\"PASS\""){Console.WriteLine("WebView2 PASS");Environment.ExitCode=0;Close();return;}
#if STATE
                            if(answer.Contains("STATE ")){Console.WriteLine(answer);Environment.ExitCode=0;Close();return;}
#endif
                            if(answer.Contains("FAIL")){Fail(answer);return;}
                        }
                        Fail("Test timed out");return;
                    }
                }
                Fail("No navigation");
            }
#endif
        } catch(WebView2RuntimeNotFoundException){
            Fail("Microsoft Edge WebView2 Runtime is required. Install the Evergreen Runtime from Microsoft, then reopen Chess Coach.");
        } catch(Exception ex){Fail(ex.Message);}
    }
    [STAThread]
    static void Main(string[] args){
        #if SMOKE
        bool check=true;
#else
        bool check=false;
#endif
        bool first;
        using(var mutex=new Mutex(true,check?null:@"Local\ChessCoach.Desktop.v1"+ProfileFolder,out first)){
            if(!first){MessageBox.Show("Chess Coach is already open.");return;}
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new Coach(check));
        }
    }
}

