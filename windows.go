// Build from the project root with GOOS=windows GOARCH=amd64 go build -o FR-HumanBody3D.exe windows.go
package main

import (
	"embed"
	"io/fs"
	"log"
	"mime"
	"net"
	"net/http"
	"os/exec"
	"time"
)

//go:embed docs
var files embed.FS

func main() {
	root, err := fs.Sub(files, "docs")
	if err != nil {
		log.Fatal(err)
	}
	mime.AddExtensionType(".js", "text/javascript")
	mime.AddExtensionType(".glb", "model/gltf-binary")
	listener, err := net.Listen("tcp", "127.0.0.1:37039")
	if err != nil {
		log.Fatal(err)
	}
	url := "http://" + listener.Addr().String() + "/"
	log.Println("FR-HumanBody3D · Mantén esta ventana abierta mientras estudias.", url)
	exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
	assets := http.FileServer(http.FS(root))
	server := http.Server{ReadHeaderTimeout: 5 * time.Second, IdleTimeout: 60 * time.Second, Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != listener.Addr().String() || (r.Method != "GET" && r.Method != "HEAD") {
			http.Error(w, "Solicitud no admitida", http.StatusForbidden)
			return
		}
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Cross-Origin-Resource-Policy", "same-origin")
		w.Header().Set("Referrer-Policy", "no-referrer")
		assets.ServeHTTP(w, r)
	})}
	log.Fatal(server.Serve(listener))
}
