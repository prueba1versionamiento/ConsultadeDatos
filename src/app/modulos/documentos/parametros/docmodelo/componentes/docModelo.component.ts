import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovDocModeloComponent } from '../../../lov/docmodelo/componentes/lov.docModelo.component';
import { DocTipoDocumentoComponent } from './docTipoDocumento.component';
import { DocTipoDocumentoCampoComponent } from './docTipoDocumentoCampo.component';
import { DocMantTipoDocumentoComponent } from './docMantTipoDocumento.component';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-doc-modelo',
  templateUrl: 'docModelo.html',
  standalone: true,
  imports: [SharedModule, LovDocModeloComponent, DocMantTipoDocumentoComponent, DocTipoDocumentoCampoComponent, DocTipoDocumentoComponent],
})
export class DocModeloComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(DocTipoDocumentoComponent, { static: true })
  public docTipoDocumento: DocTipoDocumentoComponent;

  @ViewChild(DocTipoDocumentoCampoComponent, { static: true })
  public docTipoDocumentoCampo: DocTipoDocumentoCampoComponent;

  @ViewChild(DocMantTipoDocumentoComponent, { static: true })
  public docMantTipoDocumento: DocMantTipoDocumentoComponent;

  @ViewChild(LovDocModeloComponent, { static: false })
  private lovDocModelo: LovDocModeloComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TdocModelo', 'MODELO', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.docTipoDocumento.componenteprincipal = this.componentehijo;
    this.docTipoDocumentoCampo.componenteprincipal = this.componentehijo;
    this.docMantTipoDocumento.componenteprincipal = this.componentehijo;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    this.addConsultaPorAlias(this.alias, consulta);

    const conTipoDocumento = this.docTipoDocumento.crearDtoConsulta();
    this.addConsultaPorAlias(this.docTipoDocumento.alias, conTipoDocumento);

    const conTipoDocumentoCampo = this.docTipoDocumentoCampo.crearDtoConsulta();
    this.addConsultaPorAlias(this.docTipoDocumentoCampo.alias, conTipoDocumentoCampo);

    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.docTipoDocumento.fijarFiltrosConsulta();
    this.docTipoDocumentoCampo.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos() && this.docTipoDocumento.validaFiltrosRequeridos() && this.docTipoDocumentoCampo.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.docTipoDocumento.postQueryEntityBean(resp);
    this.docTipoDocumentoCampo.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.docTipoDocumento.alias, this.docTipoDocumento.getMantenimiento(2, false, 'TdocModelo', 'pk', 'pk.cmodelo'));
    super.addMantenimientoPorAlias(this.docTipoDocumentoCampo.alias, this.docTipoDocumentoCampo.getMantenimiento(3, false, 'TdocTipoDocumento', 'pk.ctipodocumento', 'pk.ctipodocumento'));
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  validaGrabar() {
    return super.validaGrabar() && this.docTipoDocumento.validaGrabar() && this.docTipoDocumentoCampo.validaGrabar();
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    this.docTipoDocumento.postCommit(resp, this.getDtoMantenimiento(this.docTipoDocumento.alias));
    this.docTipoDocumentoCampo.postCommit(resp, this.getDtoMantenimiento(this.docTipoDocumentoCampo.alias));

    if (resp.cod === 'OK') {
      this.fijarClavePrincipal(this.registro.pk);
    }
  }

  /**Muestra lov de modelo de documentos */
  mostrarLovDocModelo(): void {
    this.lovDocModelo.showDialog();
  }

  /**Retorno de lov de modelo de documentos. */
  fijarLovDocModeloSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cmodelo = reg.registro.pk;
      this.mcampos.nmodelo = reg.registro.nombre;

      this.fijarClavePrincipal(reg.registro.pk);

      this.consultar();
    }
  }

  fijarClavePrincipal(pk) {
    this.mfiltros.pk = pk;
    this.docTipoDocumento.mfiltros.pk_cmodelo = pk;
    this.docTipoDocumentoCampo.mfiltros.pk_cmodelo = pk;
  }

}
