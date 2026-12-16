import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';

@Component({
  selector: 'app-docs-dpf-linea',
  templateUrl: 'docsDpfLinea.html',
  standalone: true,
  imports: [FileUploadModule, LovOperPlazoComponent, SharedModule, DocsTramitesModule]
})
export class DocsDpfLineaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperPlazoComponent, { static: false })
  lovOperacion: LovOperPlazoComponent;


  @ViewChild('documentCertificadoDpfComponent', { static: false })
  public documentCertificadoDpfComponent: DocsTramitesComponent;

  @ViewChild('documentLicitudDpfComponent', { static: false })
  public documentLicitudDpfComponent: DocsTramitesComponent;


  @ViewChild('documentBiometriaDpfComponent', { static: false })
  public documentBiometriaDpfComponent: DocsTramitesComponent;

  @ViewChild('documentContratoDpfComponent', { static: false })
  public documentContratoDpfComponent: DocsTramitesComponent;


  mensajeVacio = '';
  cdocumentotareaLicitudDpf: number = 9;
  cdocumentotareaCertificadoDpf: number = 10;
  cdocumentotareaBiometriaDpf: number = 11;
  cdocumentotareaContratoDpf: number = 12;

  coperacionDocs: number = null;

  //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
  porcentajeCompresion: string = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaOperacion', 'PLAOPERACION', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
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
    // super.postCommitEntityBean(resp);
  }

  /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
  public manejarDatosLovOperacionPlazo(resp: any) {
    this.coperacionDocs = null;
    if (resp.cod !== 'OK') {
      return;
    }

    this.mcampos.coperacionvista = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    setTimeout(() => {
      this.coperacionDocs = resp.OPERACION[0].coperacion;
    }, 100);
  }

  /**Muestra lov de operaciones */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.showDialogPersona();
  }

  /**Retorno de lov de operaciones. */
  fijarLovOperacionPlazoSelec(reg: any): void {
    this.coperacionDocs = null;
    if (reg.registro !== undefined) {
      this.mcampos.cmoneda = reg.registro.cmoneda;
      this.mcampos.coperacionvista = reg.registro.coperacion;
      setTimeout(() => {
        this.coperacionDocs = reg.registro.coperacion;
      }, 100);
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrop = {};
    mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
    const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
    this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {

    if (resp.PORCENCOMPRESION) {
      this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
    }
  }

}
