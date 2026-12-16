import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';

@Component({
  selector: 'app-asignar-seguimiento-credito',
  templateUrl: 'asignarSeguimientoCredito.html',
  standalone: true,
  imports: [SharedModule, FileUploadModule],
})
export class AsignarSeguimientoCreditoComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  private listaRegistrosProcesados: any = [];
  private listaConSeguimiento: any = [];
  private lSeguimientoPostQ: any = [];
  public listaError: any = [];
  public archivoErrores: boolean;
  public fileBytes: any;
  public todos = false;
  public displayDialog: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'ASIGNARSEGUIMIENTO', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }



  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod == "OK" && resp.listaoperaciones !== undefined) {
      this.lregistros = resp.listaoperaciones;
      this.lSeguimientoPostQ = this.lregistros
        .filter(reg => reg.requiereseguimiento);

      this.listaError = resp.listaError || [];
      this.displayDialog = this.listaError.length > 0;
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.listaConSeguimiento = this.lregistros.filter(reg => (!this.lSeguimientoPostQ.some(seguimiento => seguimiento.coperacion === reg.coperacion)) && reg.requiereseguimiento);
    this.rqMantenimiento.listaConSeguimiento = this.listaConSeguimiento;
    super.grabar();
  }

  public postCommit(resp: any) {
    if (resp.cod == "OK") {
      this.lSeguimientoPostQ = this.lregistros.filter(reg => reg.requiereseguimiento);
    }
    super.postCommitEntityBean(resp);
  }

  onSelectArchivo(event: any) {
    const file = event.files[0];
    this.rqConsulta.nombrearchivo = file.name;
    this.nombreArchivoGeneral = file.name;

    const fReader = new FileReader();
    fReader.addEventListener('loadend', (e) => this.procesarArchivo(e));
    fReader.readAsDataURL(file);
  }

  procesarArchivo(event) {
    const base64Data = event.srcElement.result.split('base64,')[1];
    this.rqConsulta.archivobytes = base64Data;
    this.rqConsulta.CODIGOCONSULTA = "CONSULTASEGUIMIENTOCARTERA";
    super.consultar();
  }

  seleccionarTodos() {
    const operacionesEnSeguimiento = new Set(this.lSeguimientoPostQ.map(item => item.coperacion));
    this.lregistros.forEach(registro => {
      if (!operacionesEnSeguimiento.has(registro.coperacion)) {
        registro.requiereseguimiento = this.todos;
      }
    });
  }

}
