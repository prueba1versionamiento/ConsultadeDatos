import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { LovEmpleadoCargoComponent } from '@cima/modulos/talentohumano/lov/empleadocargo/componentes/lov.empleadoCargo.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
@Component({
  selector: 'app-docs-contratos-thu',
  templateUrl: 'docsContratosThu.html',
  standalone: true,
  imports: [FileUploadModule, DocsTransaccionModule, SharedModule, LovEmpleadoCargoComponent],
})
export class DocsContratosThuComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  @ViewChild(LovEmpleadoCargoComponent, { static: false })
  lovcargos: LovEmpleadoCargoComponent

  idrelacionado: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'HISTORIALCARGOS', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = 14;
    this.componentedocs.ctransacciondocs = 65;
  }

  ngAfterViewInit() {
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

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    super.grabar();
  }

  public postCommit(resp: any) {
  }

  /**
     * La consulta se ejecuta en lov de personas
     */
  public manejarDatosLovPersonas(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
  }

  showDialogPersona() {
    this.lovcargos.displayLov = true;
  }

  /**Muestra lov de operaciones */
  mostrarLovCargoEmpleado(): void {
    this.lovcargos.showDialogPersona();
  }

  fijarLovCargoEmpleadoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.idrelacionado = reg.registro.codigo;

      this.consultaDocumentos(reg.registro.codigo);
    }
  }

  private consultaDocumentos(codigo: string) {
    this.componentedocs.valoridrelacionado = codigo;
    this.componentedocs.consultarDocumentos();
  }

}
