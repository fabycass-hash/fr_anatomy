package cl.franatomy.study;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
public class Main extends Activity {
 private ValueCallback<android.net.Uri[]> callback;
 protected void onActivityResult(int request,int result,android.content.Intent data){
  super.onActivityResult(request,result,data);
  if(request==7 && callback!=null){
   callback.onReceiveValue(result==RESULT_OK && data!=null && data.getData()!=null && "content".equals(data.getData().getScheme())?new android.net.Uri[]{data.getData()}:null);
   callback=null;
  }
 }
 public void onCreate(Bundle state) {
  super.onCreate(state);
  WebView w=new WebView(this);
  w.getSettings().setJavaScriptEnabled(true);
  w.getSettings().setDomStorageEnabled(true);
  w.getSettings().setAllowFileAccess(false);
  w.getSettings().setAllowContentAccess(false);
  w.getSettings().setBlockNetworkLoads(true);
  w.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  WebView.setWebContentsDebuggingEnabled(false);
  w.setWebViewClient(new WebViewClient(){
   public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
    android.net.Uri uri=request.getUrl();
    String path=uri.getPath();
    if(!"https".equals(uri.getScheme())||!"appassets.androidplatform.net".equals(uri.getHost())||path==null||path.contains("..")||!path.startsWith("/"))return new WebResourceResponse("text/plain","UTF-8",null);
    String name=path.substring(1);
    String mime=name.endsWith(".bin")?"application/octet-stream":name.endsWith(".js")?"application/javascript":name.endsWith(".html")?"text/html":name.endsWith(".css")?"text/css":name.endsWith(".glb")?"model/gltf-binary":name.endsWith(".jpg")?"image/jpeg":name.endsWith(".png")?"image/png":name.endsWith(".svg")?"image/svg+xml":name.endsWith(".woff2")?"font/woff2":name.endsWith(".json")?"application/json":"text/plain";
    try{return new WebResourceResponse(mime,mime.startsWith("text/")||mime.contains("javascript")?"UTF-8":null,getAssets().open(name));}
    catch(java.io.IOException e){return new WebResourceResponse("text/plain","UTF-8",null);}
   }
   public boolean shouldOverrideUrlLoading(WebView view,String url){
    return !url.matches("https://appassets[.]androidplatform[.]net/(privacy|terms|index)[.]html");
   }
  });
  w.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView view, ValueCallback<android.net.Uri[]> cb, FileChooserParams params){
    if(callback!=null)callback.onReceiveValue(null);
    callback=cb;
    android.content.Intent intent=new android.content.Intent(android.content.Intent.ACTION_OPEN_DOCUMENT);
    intent.addCategory(android.content.Intent.CATEGORY_OPENABLE);
    intent.setType(params.getAcceptTypes().length>0 && params.getAcceptTypes()[0].startsWith("image/")?"image/*":"application/pdf");
    try{startActivityForResult(intent,7);}catch(Exception e){callback.onReceiveValue(null);callback=null;}
    return true;
   }
  });
  setContentView(w);
  w.loadUrl("https://appassets.androidplatform.net/index.html");
 }
}
