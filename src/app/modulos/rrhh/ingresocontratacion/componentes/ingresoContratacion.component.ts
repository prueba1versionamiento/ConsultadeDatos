import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocsPanelDocumentosComponent } from '../../../documentos/util/docspaneldocumentos//componentes/docsPanelDocumentos.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsPanelDocumentosModule } from '@cima/modulos/documentos/util/docspaneldocumentos/docsPanelDocumentos.module';

@Component({
  selector: 'app-ingreso-contratacion',
  templateUrl: 'ingresoContratacion.html',
  standalone: true,
  imports: [SharedModule, DocsPanelDocumentosModule]
})
export class IngresoContratacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(DocsPanelDocumentosComponent, { static: false })
  docsPanelDocumentosComponent: DocsPanelDocumentosComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TrhuContratacion', 'TRHUCONTRATACION', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    // Primero asignar componentes antes de iniciar
    this.componentedocs = this.docsPanelDocumentosComponent;
    super.init(this.formFiltros);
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

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    this.enproceso = false;
    // Necesario para consultar documentos asociados a registros existentes
    this.componentedocs.rqConsulta['campobeanid'] = 'pk';
    this.componentedocs.consultar();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.registro.mdatos.npersona = this.registro.nombre + ' ' + this.registro.apellido;

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }
}
