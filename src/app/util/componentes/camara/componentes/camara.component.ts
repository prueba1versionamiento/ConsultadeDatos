import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';

@Component({
    selector: 'app-camara',
    templateUrl: 'camara.html',
    standalone: false
})
export class CamaraComponent implements OnInit, AfterViewInit {

  @ViewChild('videoplayer', { static: false }) videoPlayer: any;

  @ViewChild('canvas', { static: false }) canvas: any;

  public showVideo: any = false;

  private streamobject = null;

  context: any;
  comment: string;
  identifier: string;

  @Input() width: number;
  @Input() height: number;

  constructor() { }

  ngOnInit() {
    this.width = 240;
    this.height = 180;
  }

  ngAfterViewInit() {

  }

  public playVideo() {
    this.context = this.canvas.nativeElement.getContext('2d');
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then((stream: any) => {
          this.streamobject = stream;
          this.videoPlayer.nativeElement.src = window.URL.createObjectURL(stream);
          this.videoPlayer.nativeElement.play();
          this.showVideo = false;
        });
    }
  }

  public stopVideo() {
    if (this.streamobject != null && this.streamobject.getVideoTracks().length > 0) {
      this.streamobject.getVideoTracks()[0].stop();
    }
  }

  public capture() {
    this.context.drawImage(this.videoPlayer.nativeElement, 0, 0, this.width, this.height);
    this.showVideo = true;
  }

  public mostrarVideo() {
    this.showVideo = false;
  }

  public obtenerImagenBase64() {
    let imgData: any = this.canvas.nativeElement.toDataURL('img/png');
    imgData = imgData.replace('data:image/png;base64,', '');
    return imgData;
  }

}
