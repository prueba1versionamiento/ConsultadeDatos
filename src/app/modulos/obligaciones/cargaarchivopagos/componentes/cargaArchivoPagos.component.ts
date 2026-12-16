import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { OblTablaAmortizacionComponent } from '../submodulos/tablaamortizacion/_obl.tablaAmortizacion.component';
import { LovOperacionObligacionesComponent } from '../../lov/operacion/componentes/lov.operacionObligacion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { BitacoraComponent } from './_bitacora.component';
import { BitacoraErroresComponent } from './_bitacoraErrores.component';

@Component({
  selector: 'app-carga-archivo-pagos',
  templateUrl: 'cargaArchivoPagos.html',
  standalone: true,
  imports: [SharedModule, FileUploadModule, LovOperacionObligacionesComponent, BitacoraComponent, BitacoraErroresComponent, OblTablaAmortizacionComponent]
})
export class CargaArchivoPagosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperacionObligacionesComponent, { static: false })
  private lovOperacion: LovOperacionObligacionesComponent;

  public lmodulos: SelectItem[] = [{ label: '...', value: null }];

  public ltipoarchivo: SelectItem[] = [{ label: '...', value: null }];

  public ltipoarchivototal = [];

  @ViewChild('tablaAmortizacion', { static: false })
  tablaAmortizacionComponent: OblTablaAmortizacionComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CARGAARCHIVOSNOMINA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    if (this.mod == 42 && this.tran == 101) { // CARGA ARCHIVO DE CONVENIO DE PAGOS
      this.lovOperacion.mfiltros.cestatus = 'ING';
    } else if (this.mod == 42 && this.tran == 102) {
      this.lovOperacion.mfiltros.cestatus = 'VIG';
    }
  }

  crearNuevo() {
    // NO APLICA
  }

  actualizar() {
    // NO APLICA
  }

  eliminar() {
    // NO APLICA
  }

  cancelar() {
    // NO APLICA
  }

  public selectRegistro(registro: any) {
    // NO APLICA
  }

  consultar() {
    // NO APLICA
  }

  public postQuery(resp: any) {
    // NO APLICA
  }

  grabar(): void {
    if (this.estaVacio(this.rqMantenimiento.archivobytes)) {
      this.mostrarMensajeError('ARCHIVO REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mcampos.coperacion)) {
      return this.mostrarMensajeError('OPERACIÓN REQUERIDA');
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.coperacion = this.mcampos.coperacion;

    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
    super.grabar({ multiplecommit: false });
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {
      super.mostrarMensajeSuccess(resp.msgusu);
    }

  }

  validaGrabar() {
    return super.validaGrabar();
  }

  onSelectArchivo(event) {
    const file = event.files[0];
    this.rqMantenimiento.nombrearchivo = file.name;
    this.nombreArchivoGeneral = file.name;
    this.rqMantenimiento.extension = file.name.substr(file.name.lastIndexOf('.') + 1);

    const fReader = new FileReader();
    fReader.addEventListener('loadend', this.actualizaArchivo);
    fReader.readAsDataURL(file);
  }

  actualizaArchivo = (event) => {
    this.rqMantenimiento.archivobytes = event.srcElement.result.split('base64,')[1];
  }

  onCancelArchivo(event) {
    this.rqMantenimiento.nombrearchivo = null;
    this.rqMantenimiento.extension = null;
    this.rqMantenimiento.archivobytes = null;
    this.nombreArchivoGeneral = null;
  }

  cambiaModulo() {
    this.ltipoarchivo = [];

    for (const item of this.ltipoarchivototal) {
      if (item.pk.cmodulo == this.rqMantenimiento.cmoduloarchivo) {
        this.ltipoarchivo.push({ label: item.nombre, value: item.pk.ctipoarchivo });
      }
    }
    if (this.ltipoarchivo.length > 0) {
      this.rqMantenimiento.ctipoarchivo = this.ltipoarchivo[0].value;
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();
    let mfiltrosModulo: any = {};
    if (this.mod === 15 && this.tran === 34) {
      mfiltrosModulo = { 'pk': 15 };
    } else {
      mfiltrosModulo = { 'pk': 42 };
    }
    const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', mfiltrosModulo, {});
    consultamod.cantidad = 200;
    this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

    const consTipoArchivo = super.crearConsulta('TgenCargaArchivo', 'Y', 't.nombre', this.filtroCargaArchivo(), {});
    consTipoArchivo.cantidad = 10;
    this.addConsultaCatalogos('TIPOARCHIVO', consTipoArchivo, null, null, null);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    this.ltipoarchivototal = resp.TIPOARCHIVO;

    this.rqMantenimiento.cmoduloarchivo = this.lmodulos[1].value;
    this.cambiaModulo();
  }

  /**
   * La consulta se ejecuta en lov de operaciones de obligaciones financieras.
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.consultar();
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.showDialog();
  }

  /**Retorno de lov de operacion. */
  fijarLovOperacionObligacionSelec(reg: any): void {

    this.limpiarMensajes();
    this.mcampos.coperacion = reg.registro.coperacion;
    this.consultar();
  }


  private filtroCargaArchivo() {
    if (this.mod == 42 && this.tran == 101) { // CARGA ARCHIVO DE CONVENIO DE PAGOS
      return { pk_ctipoarchivo: "TPOBL" };
    } else if (this.mod == 42 && this.tran == 102) {
      return { pk_ctipoarchivo: "TROBL" };
    } else if (this.mod == 15 && this.tran == 34) {
      return { pk_ctipoarchivo: "COMTC" };
    }
    return {};
  }


}
