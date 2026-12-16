import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
@Component({
  selector: 'app-carga-archivos',
  templateUrl: 'cargaArchivos.html',
  standalone: true,
  imports: [SharedModule, FileUploadModule],
})
export class CargaArchivosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lArchivo: SelectItem[] = [{ label: '...', value: null }, { label: 'Movimientos Diarios', value: 2 }];

  public ltipoarchivo: SelectItem[] = [{ label: '...', value: null }];

  public ltipoarchivototal = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CARGAARCHIVOS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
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
    this.lmantenimiento = []; // Encerar Mantenimiento
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
    let parametros = {
      proceso: 1,
      subproceso: this.rqMantenimiento.subproceso
    }

    this.rqMantenimiento.parametrosCfdBatch = parametros;
    super.grabar();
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

  consultarCatalogos(): void {


  }

  postQueryCatalogos(resp) {


  }
}
