import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { CusTransferenciaDetalleComponent } from '../submodulos/cus._transferenciaDetalle.component';
import { CarOperacionCustodioComponent } from '../submodulos/car._operacionCustodio.component';
import { CusCustodioDocumentoComponent } from '../submodulos/cus._custodioDocumento.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-car-envia-documentos-sucursal',
  templateUrl: 'car.enviaDocumentosSucursal.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, JasperModule, CarOperacionCustodioComponent, CusTransferenciaDetalleComponent,
    CusCustodioDocumentoComponent],
})
export class CarEnvioDocumentosSucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(CusTransferenciaDetalleComponent, { static: true })
  transferenciaDetalleComponent: CusTransferenciaDetalleComponent;

  @ViewChild(CarOperacionCustodioComponent, { static: true })
  operacionesCustodioComponent: CarOperacionCustodioComponent;

  @ViewChild(CusCustodioDocumentoComponent, { static: true })
  custodioDocumentoComponent: CusCustodioDocumentoComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild('reporteRecepcionDocCus', { static: false })
  public jasper: JasperComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'ENVIADOCUMENTOS', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
    this.operacionesCustodioComponent.mfiltros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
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
    if (this.tran == 61) {
      this.operacionesCustodioComponent.consultar();
    } else {
      this.custodioDocumentoComponent.consultar();
    }
  }

  validaFiltrosConsulta(): boolean {
    if (this.tran == 61) {
      return this.operacionesCustodioComponent.validaFiltrosConsulta();
    } else {
      return this.custodioDocumentoComponent.validaFiltrosConsulta();
    }
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (this.tran == 61) {
      this.operacionesCustodioComponent.postQuery(resp);
    } else {
      this.custodioDocumentoComponent.postQuery(resp);
    }
    this.transferenciaDetalleComponent.postQuery(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.cusuariodestino = this.mcampos.cusuario;

    // Los registros de la consulta se filtrar solo aquellos que tienen un valor verdader a enviar a sucursal.
    if (this.tran == 61) {
      this.rqMantenimiento.ctipodocumento = this.operacionesCustodioComponent.mcampos.ctipodocumento;
      this.operacionesCustodioComponent.lregistros = this.operacionesCustodioComponent.lregistrosConsulta
        .filter(o => { return o.mdatos.enviasucursal == true || o.mdatos.enviasucursal == 1 });
      super.addMantenimientoPorAlias(this.operacionesCustodioComponent.alias, this.operacionesCustodioComponent.getMantenimiento(1));
    } else {
      this.rqMantenimiento.ctipodocumento = this.custodioDocumentoComponent.mcampos.ctipodocumento;
      this.custodioDocumentoComponent.lregistros = this.custodioDocumentoComponent.lregistrosConsulta
        .filter(o => { return o.mdatos.enviasucursal == true || o.mdatos.enviasucursal == 1 });
      super.addMantenimientoPorAlias(this.custodioDocumentoComponent.alias, this.custodioDocumentoComponent.getMantenimiento(1));
    }

    super.addMantenimientoPorAlias(this.transferenciaDetalleComponent.alias, this.transferenciaDetalleComponent.getMantenimiento(2));
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    if (this.tran == 61) {
      this.operacionesCustodioComponent.postCommit(resp, this.getDtoMantenimiento(this.operacionesCustodioComponent.alias));
    } else {
      this.custodioDocumentoComponent.postCommit(resp, this.getDtoMantenimiento(this.custodioDocumentoComponent.alias));
    }
    this.transferenciaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.transferenciaDetalleComponent.alias));
  }

  crearDetalle(reg: any) {
    if (this.tran == 61) {
      this.transferenciaDetalleComponent.crearDetallePorOperacion(reg);
    } else {
      this.transferenciaDetalleComponent.crearDetallePorDocumento(reg);
    }
  }

  limpiarRegistros() {
    this.transferenciaDetalleComponent.lregistros = [];
    this.transferenciaDetalleComponent.totalmonto = 0.00;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    let mfil;

    if (this.tran == 61) {
      if (this.mod == 37) {
        mfil = { pk: 'CN' };
      } else {
        mfil = { pk: 'PG' };
      }
    } else {
      mfil = null;
    }
    const consultaTipoDocumento = super.crearConsulta('TcusTipoDocumento', 'Y', 't.nombre', mfil, null, null);
    consultaTipoDocumento.cantidad = 50;
    this.addConsultaCatalogos('TIPODOCUMENTO', consultaTipoDocumento, this.transferenciaDetalleComponent.ltipodocumentos, super.llenaListaCatalogo, 'pk');

    const consultaCustodio = super.crearConsulta('TcusCustodio', 'N', 't.cpersona', null, null, null);
    consultaCustodio.cantidad = 1;
    consultaCustodio.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania ');
    this.addConsultaCatalogos('PERSONACUSTODIO', consultaCustodio, null, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.PERSONACUSTODIO)) {
      const custodio = resp.PERSONACUSTODIO;
      this.mcampos.cpersona = custodio.cpersona;
      this.mcampos.cusuario = custodio.cusuario;
      this.mcampos.npersona = custodio.mdatos.npersona;
    }
  }

  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersonalov = reg.registro.nombre;
      this.mcampos.cpersonalov = reg.registro.cpersona;
      this.custodioDocumentoComponent.mfiltrosigual.cpersona = reg.registro.cpersona;
      this.transferenciaDetalleComponent.mfiltrosigual.cpersona = reg.registro.cpersona;
    }
  }

  public descargarReporte(): void {
    const { finicio, ffin, ctipodocumento } = this.custodioDocumentoComponent.mcampos;

    if (this.estaVacio(ctipodocumento) || this.estaVacio(finicio) || this.estaVacio(ffin)) {
      return this.mostrarMensajeInfo("SELECCIONAR VALORES REQUERIDOS PARA LA CONSULTA Y GENERACIÓN DE REPORTES")
    }

    this.jasper.nombreReporteJasper = '7/report_func_doc_usuario_cus.jasper';
    this.jasper.nombreArchivo = 'REPORTE_ENVIO_FUNC_USUARIO_CUSTODIO' + this.appService.dtoServicios.mradicacion.fcontable;
    this.jasper.parametros.cpersona = this.estaVacio(this.mfiltrosigual.cpersona) ? null : this.mfiltrosigual.cpersona;
    this.jasper.parametros.cusuariorecepta = this.appService.dtoServicios.mradicacion.cusuario;
    // Agregar parametros
    this.jasper.parametros.finicio = this.fechaToInteger(finicio);
    this.jasper.parametros.ffin = this.fechaToInteger(ffin);
    this.jasper.parametros.ctipodocumento = ctipodocumento;

    this.jasper.generaReporteCore();
  }
}
