import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from "../../../../documentos/util/docstransaccion/docsTransaccion.module";


@Component({
  selector: 'app-reportes-servicios-s3',
  templateUrl: 'reportesServiciosS3.html',
  standalone: true,
  imports: [SharedModule, JasperModule, DocsTransaccionModule]
})
export class ReportesServiciosS3Component extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  public cusuario: String;
  public espromeringreso = true;
  public consumirS3 = false;
  public esDocumentoS3 = false;
  public esCargaDeArchivo = false;
  public idRelacion = "";
  public fechacontable;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'REPORTESERVICIOS3', false);
    this.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.fechacontable = this.appService.dtoServicios.mradicacion['fcontable'];
    this.mfiltros.ffin = this.integerToDate(this.fechacontable);
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = this.mod;
    this.componentedocs.ctransacciondocs = this.tran;
  }

  ngAfterViewInit() {
    this.consultarDocumentosS3(this.fechaToInteger(this.mfiltros.ffin));
  }

  crearNuevo() {// primero crea un registro
  }

  actualizar() { // Cuando doy confirmar se ejecuta
  }

  eliminar() {
  }

  cancelar() {
    super.cancelar();
  }


  // Inicia CONSULTA *********************
  consultar() {
    // this.crearDtoConsulta();
    super.consultar();
  }

  // public crearDtoConsulta(): Consulta {
  // }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.fechaToInteger(this.mfiltros.ffin) === this.fechacontable) {
      this.lmantenimiento = []; // Encerar Mantenimiento
      super.grabar();
    } else {
      super.mostrarMensajeError('NO SE PUEDE SUBIR ARCHIVOS DISTINTOS A LA FECHA ACTUAL');
    }

  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    // super.postCommitEntityBean(resp);
    if (resp.cod == 'OK') {
      this.consultarDocumentosS3(this.fechaToInteger(this.mfiltros.ffin));
    }
  }

  public moveDate(fechaFin: Date): void {
    this.limpiarMensajes();
    this.consultarDocumentosS3(this.fechaToInteger(fechaFin));

  }

  private subirDocumentoS3(): void {
    const fechaSeleccionadaInteger = this.fechaToInteger(this.mfiltros.ffin);
    this.generarIdRelacion(fechaSeleccionadaInteger);
    this.componentedocs.valoridrelacionado = this.idRelacion;
    super.grabar();
  }

  public generarIdRelacion(fechaBuscar: number): void {
    let id = "";
    id = this.cusuario + "-" + fechaBuscar;
    this.idRelacion = id;
  }

  /*****************************************************/
  consultarDocumentosS3(fechaBuscar: number) {
    this.generarIdRelacion(fechaBuscar);
    this.componentedocs.valoridrelacionado = this.idRelacion;
    this.componentedocs.esRequerido = false;
    this.componentedocs.mostrarOcultarBotonPorLista = true;
    this.componentedocs.consultarDocumentos();
  }

}
