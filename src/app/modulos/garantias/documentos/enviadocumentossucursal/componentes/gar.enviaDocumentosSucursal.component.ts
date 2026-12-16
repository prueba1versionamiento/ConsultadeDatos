import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { CusTransferenciaDetalleComponent } from '../submodulos/cus._transferenciaDetalle.component';
import { GarOperacionCustodioComponent } from '../submodulos/gar._operacionCustodio.component';
import { CusCustodioDocumentoComponent } from '../submodulos/cus._custodioDocumento.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-gar-envia-documentos-sucursal',
  templateUrl: 'gar.enviaDocumentosSucursal.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, GarOperacionCustodioComponent, CusTransferenciaDetalleComponent, CusCustodioDocumentoComponent],
})
export class GarEnvioDocumentosSucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(CusTransferenciaDetalleComponent, { static: true })
  transferenciaDetalleComponent: CusTransferenciaDetalleComponent;

  @ViewChild(GarOperacionCustodioComponent, { static: true })
  operacionesCustodioComponent: GarOperacionCustodioComponent;

  @ViewChild(CusCustodioDocumentoComponent, { static: true })
  custodioDocumentoComponent: CusCustodioDocumentoComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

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
    if (this.tran == 165) {
      this.operacionesCustodioComponent.consultar();
    } else {
      this.custodioDocumentoComponent.consultar();
    }
  }

  validaFiltrosConsulta(): boolean {
    if (this.tran == 165) {
      return this.operacionesCustodioComponent.validaFiltrosConsulta();
    } else {
      return this.custodioDocumentoComponent.validaFiltrosConsulta();
    }
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (this.tran == 165) {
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
    if (this.tran == 165) {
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
    if (this.tran == 165) {
      this.operacionesCustodioComponent.postCommit(resp, this.getDtoMantenimiento(this.operacionesCustodioComponent.alias));
    } else {
      this.custodioDocumentoComponent.postCommit(resp, this.getDtoMantenimiento(this.custodioDocumentoComponent.alias));
    }
    this.transferenciaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.transferenciaDetalleComponent.alias));
  }

  crearDetalle(reg: any) {
    if (this.tran == 165) {
      this.transferenciaDetalleComponent.crearDetallePorOperacion(reg);
    } else {
      this.transferenciaDetalleComponent.crearDetallePorDocumento(reg);
    }
  }

  limpiarRegistros() {
    this.transferenciaDetalleComponent.lregistros = [];
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const mfiltrosEsp: Object = {
      'pk in': '(\'HT\',\'PD\',\'FD\',\'FG\')'
    };

    const consultaTipoDocumento = super.crearConsulta('TcusTipoDocumento', 'Y', 't.nombre', {}, mfiltrosEsp, null);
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

}
