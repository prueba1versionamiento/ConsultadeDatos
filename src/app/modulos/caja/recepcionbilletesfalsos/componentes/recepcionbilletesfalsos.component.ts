import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovBilletesFalsosTransferenciaComponent } from '../../lov/lovtransferenciabilletesfalsos/componentes/lov.billetesFalsosTransferencia.component';
import { RegistroBilletesFalsosComponent } from '../subcomponentes/caj.registrobilletesfalsos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-recepcion-billetes-falsos',
  templateUrl: 'recepcionbilletesfalsos.html',
  standalone: true,
  imports: [SharedModule, LovBilletesFalsosTransferenciaComponent, RegistroBilletesFalsosComponent]
})
export class RecepcionBilletesFalsosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovBilletesFalsosTransferenciaComponent, { static: true })
  private lovBilletesFalsos: LovBilletesFalsosTransferenciaComponent;

  @ViewChild(RegistroBilletesFalsosComponent, { static: true })
  private registroBilletesFalsos: RegistroBilletesFalsosComponent;

  ctransferencia: number;
  fingreso: number;
  cusuario: String;
  transferencia: any = [];
  csucursalenvio: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcajTransBilletesFalsosDetalle', 'RECEPCIONBILLETESFALSOS', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.lovBilletesFalsos.mfiltros.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;
    this.lovBilletesFalsos.mfiltros.procesado = 'I';
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.ctransferencia)) {
      this.mostrarMensajeError('POR FAVOR SELECCIONE UNA TRANSFERENCIA');
    } else {
      this.rqConsulta = this.crearConsulta(this.entityBean, 'Y', 't.pk.cregistrobf', this.mfiltros, this.mfiltrosesp);
      this.rqConsulta.addSubquery('TcajBilletesFalsos', 'nombreinstitucionfinanciera', 'institucion', 'i.pk = t.pk.cregistrobf');
      this.rqConsulta.addSubquery('TcajBilletesFalsos', 'lugarrecepcion', 'lugarrecepcion', 'i.pk = t.pk.cregistrobf');
      this.rqConsulta.addSubquery('TgenDocumentoSecuencia', 'secuenciactual', 'numeroregistro', 'i.cregistrobf = t.pk.cregistrobf');
      this.addConsulta(this.rqConsulta);
      super.consultar();
    }
  }

  public postQuery(resp: any) {
    this.lregistros = [];
    if (!this.estaVacio(resp.RECEPCIONBILLETESFALSOS)) {
      this.lregistros = resp.RECEPCIONBILLETESFALSOS;
    }
  }

  grabar(): void {
    this.validarSeleccion();
    this.rqMantenimiento.FORMULARIOSPROCESADOS = this.transferencia;

    this.rqMantenimiento.FINGRESOTRANS = this.fingreso;
    this.rqMantenimiento.CTRANSFERENCIA = this.ctransferencia;
    this.rqMantenimiento.CSUCURSALENVIO = this.csucursalenvio;
    super.grabar()
  }

  validarSeleccion() {
    this.transferencia.forEach(reg => {
      this.lregistros.forEach(lregistro => {
        if (reg.pk.cregistrobf === lregistro.pk.cregistrobf) {
          lregistro.mdatos.recepcionformulario = true;
        } else {
          lregistro.mdatos.recepcionformulario = false;
        }
      });
    });
  }

  public postCommit(resp: any) {
    this.actualizar();
    this.lovBilletesFalsos.consultar();
    this.cusuario = null;
    this.ctransferencia = null;
    this.lregistros = [];
    this.transferencia = [];
    this.registroBilletesFalsos.consultar();

  }

  limpiarRegistros() {
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    this.ejecutarConsultaCatalogos();
  }


  public mostrarLovBilletesFalsos(): void {
    this.lovBilletesFalsos.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovDatosTransferencia(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_ctransbilletesfalsos = reg.registro.pk.ctransbilletesfalsos;
      this.mfiltros.pk_fingreso = reg.registro.pk.fingreso;
      this.mfiltros.pk_csucursalingreso = reg.registro.pk.csucursalingreso;
      this.cusuario = reg.registro.cusuarioorigen;
      this.ctransferencia = reg.registro.pk.ctransbilletesfalsos;
      this.fingreso = reg.registro.pk.fingreso;
      this.csucursalenvio = reg.registro.pk.csucursalingreso;
    }
    this.consultar();
  }

}
