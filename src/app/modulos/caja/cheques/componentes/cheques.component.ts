import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Output, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-locales',
  templateUrl: 'cheques.html',
  standalone: false
})
export class ChequesLocalesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  @Output() eventoCheques = new EventEmitter();
  @ViewChild('tblcheques', { static: false }) tblcheques: ElementRef;
  public mostrarCheques = false;
  public total = 0;
  public lbancos: SelectItem[];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcajLocales', 'DESGLOSECHQ', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.rutatransito = this.lbancos[0].value;
    const lregistrosaux = [...this.lregistros];
    lregistrosaux.push(this.registro);
    this.lregistros = lregistrosaux;
    setTimeout(() => {
      this.tblcheques['el'].nativeElement.getElementsByTagName('input')[lregistrosaux.length - 1].focus();
    }, 0);

  }

  actualizar() {
    if (!this.validarCheques()) {
      return;
    }
    this.activarEvento();
    this.mostrarCheques = false;
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
  }


  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
  }

  public activarEvento() {
    this.sumar();
    this.eventoCheques.emit({ total: this.total });
  }

  public mostrarDialogo() {
    this.mostrarCheques = true;
    setTimeout(() => {
      const lregistrosaux = [...this.lregistros];
      if (lregistrosaux.length > 0) {
        this.tblcheques['el'].nativeElement.getElementsByTagName('input')[0].focus();
      }
    }, 0);

  }

  public validarCheques(): boolean {
    let mensaje = '';
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (this.estaVacio(item.cuentaduenacheque)) {
          mensaje = 'NÚMERO DE CUENTA DUEÑA DEL CHEQUE REQUERIDA';
          break;
        }
        if (this.estaVacio(item.numerocheque)) {
          mensaje = 'NÚMERO DE CHEQUE REQUERIDO';
          break;
        }
        if (this.estaVacio(item.valorcheque)) {
          mensaje = 'VALOR DEL CHEQUE REQUERIDO';
          break;
        }
      }
    }

    // para controla si da commit en con el dialogo de cheques abierto.
    if (mensaje === '' && this.mostrarCheques === true) {
      this.activarEvento();
      this.mostrarCheques = false;
    }
    if (mensaje !== '') {
      this.mostrarMensajeError(mensaje);
      return false;
    }
    return true;
  }

  public sumar() {
    this.total = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (!this.estaVacio(item.valorcheque) && !isNaN(item.valorcheque)) {
          this.total += parseFloat(item.valorcheque);
        }
      }
    }
    this.total = parseFloat(this.total.toFixed(2));
  }

  consultarCatalogos(): any {
    this.lbancos = [];
    if (!this.estaVacio(sessionStorage.getItem('BANCOS'))) {
      const lbancosaux = JSON.parse(this.appService.dtoServicios.desencriptar(sessionStorage.getItem('BANCOS')));
      for (const i in lbancosaux) {
        if (lbancosaux.hasOwnProperty(i)) {
          const reg: any = lbancosaux[i];
          this.lbancos.push({ label: reg.nombre, value: reg.pk });
        }
      }
      return;
    }
    // si no esta es session consulata en la base.
    this.encerarConsultaCatalogos();
    const consBancos = super.crearConsulta('TcajBanco', 'Y', 't.nombre', { activo: true }, {});
    consBancos.cantidad = 500;
    this.addConsultaCatalogos('BANCOS', consBancos, this.lbancos, this.llenaListaCatalogo, 'pk', this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (resp.BANCOS) {
      sessionStorage.setItem('BANCOS', this.appService.dtoServicios.encriptar(JSON.stringify(resp.BANCOS)));
    }
  }

}
