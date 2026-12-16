import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ButtonModule } from 'primeng/button';
import { environment } from 'src/environments/environment';

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'acciones-cabecera',
  templateUrl: 'accionesCabecera.html',
  standalone: true,
  imports: [ButtonModule, CommonModule]
})

export class AccionesCabeceraComponent implements OnInit {

  @Input()
  componente: BaseComponent;

  @Input()
  mostrarRecargar = true;

  @Input()
  mostrarGrabar = true;

  @Input()
  mostrarFinTarea = true;

  @Input()
  esTramite = false;

  @Input()
  etiquetaGrabar = 'Grabar (F10)';

  @Input()
  metodoGrabar = 'grabar';

  deshabilitarBotonGrabar = false; //varaibla para desabilitar o habilitar el boton guardar

  @HostListener('window:keydown', ['$event'])
  eventoTeclaPressDown(e: KeyboardEvent) {
    const tabindex = Number(sessionStorage.getItem('tabindexactual'));
    const tabid = 'tab' + (tabindex + 1);
    if (tabid !== this.componente.tabid) {
      return;
    }

    let k = null;
    if (e.which) {
      k = e.which;
    } else if (e.keyCode) {
      k = e.keyCode;
    }

    // ALT
    if (e.altKey && (k === 37 || k === 39)) {
      e.preventDefault();
      return false;
    }
    if (e.altKey && (k === 115)) {
      e.preventDefault();
      return false;
    }
    if (e.altKey) {
      return false;
    }
    // permitir altgr
    if (e.ctrlKey && e.altKey) {
      return true;
    }
    // CTRL
    // Control para permitir: ctrl+c  67, ctrl+v  86, ctrl+x  88, ctrl+p  80, ctrl+a  65, ctrl+y  89, ctrl+z  90
    if (e.ctrlKey === true && (k === 65 || k === 67 || k === 80 || k === 86 || k === 88 || k === 89 || k === 90)) {
      return true;
    }
    if (e.ctrlKey === true && k === 99) { return true; }
    if (e.ctrlKey === true && k === 118) { return true; }
    if (e.ctrlKey === true && k === 120) { return true; }
    if (e.ctrlKey && k === 84) {
      e.stopPropagation();
      e.preventDefault();
      return false;
    }
    if (e.ctrlKey) {
      e.stopPropagation();
      e.preventDefault();
      return false;
    }
    // f2-113,  f3-114, f6-117, f11-122, f12-123
    if (k >= 112 && k <= 123) {
      e.stopPropagation();
      e.preventDefault();
      return false;
    }
    return true;
  }

  @HostListener('window:keyup', ['$event'])
  eventoTecla(e: KeyboardEvent) {
    const tabindex = Number(sessionStorage.getItem('tabindexactual'));
    const tabid = 'tab' + (tabindex + 1);
    if (tabid !== this.componente.tabid) {
      return;
    }

    let k = null;
    if (e.which) {
      k = e.which;
    } else if (e.keyCode) {
      k = e.keyCode;
    }

    // ALT
    if (e.altKey && (k === 37 || k === 39)) {
      e.preventDefault();
      return false;
    }
    if (e.altKey && (k === 115)) {
      e.preventDefault();
      return false;
    }
    if (e.altKey) {
      return false;
    }
    // permitir altgr
    if (e.ctrlKey && e.altKey) {
      return true;
    }
    // CTRL
    // Control para permitir: ctrl+c  67, ctrl+v  86, ctrl+x  88, ctrl+p  80, ctrl+a  65, ctrl+y  89, ctrl+z  90
    if (e.ctrlKey === true && (k === 65 || k === 67 || k === 80 || k === 86 || k === 88 || k === 89 || k === 90)) {
      return true;
    }
    if (e.ctrlKey === true && k === 99) { return true; }
    if (e.ctrlKey === true && k === 118) { return true; }
    if (e.ctrlKey === true && k === 120) { return true; }
    if (e.ctrlKey && k === 84) {
      e.preventDefault();
      return false;
    }
    ///////////////////////////

    // f2-113  f3-114 f6-117 f11-122 f12-123
    if (k === 113 || k === 117 || k === 122 || k === 123) {
      return false;
    }
    if (!e.ctrlKey) {
      // F1
      if (k === 112) {
        // Util.mostrarAyuda();
        return false;
      }
      // F3 Carga paginas, con atajo de teclado.
      if (k === 114) {
        // Teclas.togglePanelTransaccion();
        return false;
      }
      // F4
      if (k === 115) {
        return false;
      }
      // F5
      if (k === 116) {
        this.componente.recargar();
        return false;
      }
      // F7
      if (k === 118) {
        this.componente.consultar();
        return false;
      }
      // F8
      if (k === 119) {
        this.componente.consultarAnterior({ baseurl: environment.ZIMA_CORE_API });
        return false;
      }
      // F9
      if (k === 120) {
        this.componente.consultarSiguiente({ baseurl: environment.ZIMA_CORE_API });
        return false;
      }
      // F10
      if (k === 121) {
        this.grabar();
        return false;
      }
    }

    ///////////////////////////
    if (e.ctrlKey) {
      e.stopPropagation();
      e.preventDefault();
      return false;
    }
    // f2-113,  f3-114, f6-117, f11-122, f12-123
    if (k >= 112 && k <= 123) {
      e.stopPropagation();
      e.preventDefault();
      return false;
    }
    return true;
    ///////////////////////////
  }

  constructor(public router: Router) {

  }

  ngOnInit() {

  }

  grabar() {
    if (this.componente.enproceso) {
      return;
    }

    this.componente[this.metodoGrabar]();

  }
}
