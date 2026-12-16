import { filter } from 'rxjs/operators';
import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Output, ElementRef, ViewChildren, QueryList } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-billetes',
  templateUrl: 'altaDenominacion.html',
  standalone: true,
  imports: [SharedModule]
})
export class AltaDenominacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoBilletes = new EventEmitter();

  @ViewChild('tblcheques', { static: false }) tblcheques: ElementRef;

  @ViewChildren('serieInput') serieInputs!: QueryList<ElementRef>;

  public mostrarBilletes = false;

  public regcajmovimiento: any;

  public lbilletes: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcajAltaDenominacion', 'ALTADENOMINACION', false, true);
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
    const lregistrosaux = [...this.lregistros];
    if (this.regcajmovimiento) {
      this.registro.mdatos.pk.mensaje = this.regcajmovimiento.mensaje;
      this.registro.pk.mensaje = this.regcajmovimiento.mensaje;
      this.registro.cpersonatran = this.regcajmovimiento.cpersona;
      this.lbilletes = this.lbilletes.filter(f => (f.label == '50' || f.label == '100'));
      this.lbilletes.unshift({ label: '...', value: null });
    }
    lregistrosaux.push(this.registro);
    this.lregistros = lregistrosaux;
    setTimeout(() => {
      this.tblcheques['el'].nativeElement.getElementsByTagName('input')[lregistrosaux.length - 1].focus();
    }, 0);
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    if (!this.validarBilletes()) {
      return;
    }
    if (this.validarSerieBilletes()) {
      return;
    }
    this.mostrarBilletes = false;
  }


  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(2);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    console.log(resp);
  }


  public mostrarDialogo() {
    this.mostrarBilletes = true;
    setTimeout(() => {
      const lregistrosaux = [...this.lregistros];
      if (lregistrosaux.length > 0) {
        this.tblcheques['el'].nativeElement.getElementsByTagName('input')[0].focus();
      }
    }, 0);
  }

  public mostrarDialogoConReg(reg: any) {
    if (this.regcajmovimiento) {
      if (this.regcajmovimiento.documento != reg.documento) {
        if (this.lregistros.length > 0) {
          this.mostrarMensajeError("Tiene registros de alta denominación pendientes por guardar para el movimiento con documento: " + this.regcajmovimiento.documento);
        } else {
          this.regcajmovimiento = reg;
          this.mostrarDialogo();
        }
      } else {
        this.regcajmovimiento = reg;
        this.mostrarDialogo();
      }
    } else {
      this.regcajmovimiento = reg;
      this.mostrarDialogo();
    }
  }

  public validarBilletes(): boolean {
    let mensaje = '';
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (this.estaVacio(item.cdenominacion)) {
          mensaje = 'BILLETE REQUERIDO';
          break;
        }
        if (item.serie == undefined || this.estaVacio(item.serie.trim())) {
          mensaje = 'SERIE DEL BILLETE REQUERIDO';
          break;
        }
      }
    }

    if (mensaje !== '') {
      this.mostrarMensajeError(mensaje);
      return false;
    }
    return true;
  }

  consultarCatalogos(): any {
    this.lbilletes = [];
    this.lbilletes = [{ label: '...', value: null }];

    if (!this.estaVacio(sessionStorage.getItem('BILLETES'))) {
      const lbancosaux = JSON.parse(this.appService.dtoServicios.desencriptar(sessionStorage.getItem('BILLETES')));
      for (const i in lbancosaux) {
        if (lbancosaux.hasOwnProperty(i)) {
          const reg: any = lbancosaux[i];
          if (reg.ctipodenominacion === 2) {
            this.lbilletes.push({ label: reg.valor, value: reg.pk.cdenominacion });
          }
        }
      }
      return;
    }

    // si no esta es session consulata en la base.
    this.encerarConsultaCatalogos();
    const consBilletes = super.crearConsulta('TcajDenominacion', 'Y', 't.pk', {}, {});
    consBilletes.cantidad = 500;
    this.addConsultaCatalogos('BILLETES', consBilletes, this.lbilletes, this.llenaListaCatalogo, 'pk.cdenominacion', this.componentehijo, false, 'valor');
    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (resp.BILLETES) {
      sessionStorage.setItem('BILLETES', this.appService.dtoServicios.encriptar(JSON.stringify(resp.BILLETES)));
    }
  }

  public mostrarDialogoFiltro() {
    this.mostrarBilletes = true;
    this.lbilletes = this.lbilletes.filter(f => (f.label == '50' || f.label == '100'));
    setTimeout(() => {
      const lregistrosaux = [...this.lregistros];
      if (lregistrosaux.length > 0) {
        this.tblcheques['el'].nativeElement.getElementsByTagName('input')[0].focus();
      }
    }, 0);
  }

  public validarSerieBilletes(): boolean {
    const lregistrosfiltrados = this.lregistros
      .map((item, index) => ({ ...item, index }))
      .filter(item => item.serie && item.serie.trim() !== '');

    const serieCount: Record<string, number[]> = {}; // Mapa de series a índices
    let serieDuplicada: string | null = null;
    let ultimoIndiceDuplicado: number | null = null;

    for (const item of lregistrosfiltrados) {
      const serie = item.serie.trim();

      if (!serieCount[serie]) {
        serieCount[serie] = [item.index];
      } else {
        serieCount[serie].push(item.index);
        serieDuplicada = serie;
        ultimoIndiceDuplicado = item.index;
      }
    }

    if (serieDuplicada && ultimoIndiceDuplicado !== null) {
      this.mostrarMensajeError(`REGISTRO CON SERIE DUPLICADA: [${serieDuplicada}], ES NECESARIO CORREGIR EL VALOR PARA CONTINUAR.`);
      setTimeout(() => {
        const inputsArray = this.serieInputs.toArray();
        const inputDuplicado = inputsArray[ultimoIndiceDuplicado];
        inputDuplicado?.nativeElement.focus();
        inputDuplicado?.nativeElement.select();
      }, 0);

      return true;
    }

    this.limpiarMensajes();
    return false;
  }
}
