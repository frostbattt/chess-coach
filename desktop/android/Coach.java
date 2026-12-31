package io.github.frostbattt.chesscoach;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

public final class Coach extends Activity {
    private static final String HOME="https://appassets.androidplatform.net/";
    private WebView board;
    private ValueCallback<Uri[]> picker;
    private String pending;

    private WebResourceResponse resource(WebResourceRequest request) {
        String url=request.getUrl().toString();
        if(url.startsWith(HOME) && "GET".equals(request.getMethod())){
            String path=request.getUrl().getPath().substring(1);
            if(path.isEmpty())path="index.html";
            if(!path.contains("..") && path.matches("[a-zA-Z0-9_./-]+")){
                String mime;
                switch(path.substring(path.lastIndexOf('.')+1)){
                    case "html": mime="text/html"; break;
                    case "js": mime="text/javascript"; break;
                    case "css": mime="text/css"; break;
                    case "wasm": mime="application/wasm"; break;
                    case "png": mime="image/png"; break;
                    case "svg": mime="image/svg+xml"; break;
                    case "wav": mime="audio/wav"; break;
                    case "webmanifest": mime="application/manifest+json"; break;
                    default: mime="application/octet-stream";
                }
                try {
                    return new WebResourceResponse(mime,mime.startsWith("text/")?"UTF-8":null,200,"OK",
                        Collections.singletonMap("Cache-Control","no-store"),getAssets().open(path));
                } catch(IOException ignored){}
            }
        }
        return new WebResourceResponse("text/plain","UTF-8",404,"Not found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }

    private void notice(String text){Toast.makeText(this,text,Toast.LENGTH_LONG).show();}
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(24,78,61));
        root.setFitsSystemWindows(true);
        board=new WebView(this);
        root.addView(board);
        setContentView(root);
        WebSettings settings=board.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        board.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){return resource(req);}
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){
                if(req.hasGesture())notice("External links are unavailable in the offline edition.");
                return true;
            }
        });
        board.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(picker!=null)return false;
                picker=callback;
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try{startActivityForResult(i,1);}catch(RuntimeException e){picker=null;callback.onReceiveValue(null);notice("File picker unavailable.");}
                return true;
            }
            @Override public boolean onJsPrompt(WebView view,String url,String message,String value,JsPromptResult result){
                result.cancel();
                if(HOME.equals(url)&&"coach-backup".equals(message)&&value!=null&&pending==null){
                    pending=value;
                    Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE,"chess-progress.json");
                    try{startActivityForResult(i,2);}catch(RuntimeException e){pending=null;notice("Could not open the save dialog.");}
                }
                return true;
            }
        });
        board.loadUrl(HOME);
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
        if(uri!=null&&!"content".equals(uri.getScheme()))uri=null;
        if(request==1&&picker!=null){
            picker.onReceiveValue(uri==null?null:new Uri[]{uri});
            picker=null;
        }else if(request==2){
            String text=pending;
            pending=null;
            if(uri==null)return;
            if(text==null){notice("Please export again.");return;}
            try(OutputStream stream=getContentResolver().openOutputStream(uri,"wt")){
                if(stream==null)throw new IOException();
                stream.write(text.getBytes(StandardCharsets.UTF_8));
            }catch(IOException|RuntimeException e){notice("Could not save your backup. Please try again.");return;}
            notice("Progress exported.");
        }
    }
    @Override protected void onDestroy(){board.destroy();super.onDestroy();}
}
