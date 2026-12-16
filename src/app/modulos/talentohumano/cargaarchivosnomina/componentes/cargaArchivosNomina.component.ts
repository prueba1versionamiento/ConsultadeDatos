import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { BitacoraComponent } from '../componentes/_bitacora.component';
import { BitacoraErroresComponent } from '../componentes/_bitacoraErrores.component';


@Component({
  selector: 'app-carga-archivos-nomina',
  templateUrl: 'cargaArchivosNomina.html',
  standalone: true,
  imports: [SharedModule, FileUploadModule, BitacoraErroresComponent, BitacoraComponent],
})
export class CargaArchivosNominaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lmodulos: SelectItem[] = [{ label: '...', value: null }];

  public ltipoarchivo: SelectItem[] = [{ label: '...', value: null }];

  public ltipoarchivototal = [];

  public lsaldo: SelectItem[] = [{ label: '...', value: null }];

  public ltiponomina: SelectItem[] = [{ label: '...', value: null }];

  public lmes: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CARGAARCHIVOSNOMINA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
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
    if (this.estaVacio(this.mcampos.anionomina)) {
      return this.mostrarMensajeError('AÑO REQUERIDO');
    }
    if (this.estaVacio(this.mcampos.mesnomina)) {
      return this.mostrarMensajeError('MES REQUERIDO');
    }
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.anionomina = this.mcampos.anionomina;
    this.rqMantenimiento.mesnomina = this.mcampos.mesnomina;
    this.rqMantenimiento.ctiponomina = this.mcampos.ctiponomina;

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
    const mfiltrosModulo: any = { 'pk': 14 };
    const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', mfiltrosModulo, {});
    consultamod.cantidad = 200;
    this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

    let filtro = this.FiltroCargaArchivoporTransaccion();
    const consTipoArchivo = super.crearConsulta('TgenCargaArchivo', 'Y', 't.nombre', filtro, {});
    consTipoArchivo.cantidad = 10;
    this.addConsultaCatalogos('TIPOARCHIVO', consTipoArchivo, null, null, null);

    if (this.tran == 70) { // ingresos
      const conBeneficios = super.crearConsulta('TthuBeneficio', 'Y', 't.nombre', {}, {});
      conBeneficios.cantidad = 10;
      this.addConsultaCatalogos('BENEFICIO', conBeneficios, this.lsaldo, super.llenaListaCatalogo, 'pk');
    }
    if (this.tran == 71) { // egresos
      const conBeneficios = super.crearConsulta('TthuDescuento', 'Y', 't.nombre', {}, {});
      conBeneficios.cantidad = 10;
      this.addConsultaCatalogos('DESCUENTO', conBeneficios, this.lsaldo, super.llenaListaCatalogo, 'pk');
    }

    const consultaMes = super.crearConsulta('TthuMes', 'Y', 't.pk', {}, {});
    consultaMes.cantidad = 20;
    this.addConsultaCatalogos('MES', consultaMes, this.lmes, super.llenaListaCatalogo, 'pk');

    const consultaTipoNomina = super.crearConsulta('TthuTipoNomina', 'Y', 't.nombre', {}, {});
    consultaTipoNomina.cantidad = 20;
    this.addConsultaCatalogos('TIPONOMINA', consultaTipoNomina, this.ltiponomina, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    this.ltipoarchivototal = resp.TIPOARCHIVO;

    this.rqMantenimiento.cmoduloarchivo = this.lmodulos[1].value;
    this.mcampos.ctiponomina = this.ltiponomina[1].value;
    this.cambiaModulo();
  }

  FiltroCargaArchivoporTransaccion() {
    if (this.tran == 70) { // ingresos
      return { pk_ctipoarchivo: "INGRE" };
    }
    if (this.tran == 71) { // egresos
      return { pk_ctipoarchivo: "EGRE" };
    }
  }

}
