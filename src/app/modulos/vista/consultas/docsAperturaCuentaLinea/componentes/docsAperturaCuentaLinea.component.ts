import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
import { FileUploadModule } from 'primeng/fileupload';

@Component({
  selector: 'app-docs-apertura-cuenta-linea',
  templateUrl: 'docsAperturaCuentaLinea.html',
  standalone: true,
  imports: [SharedModule, FileUploadModule, LovOperVistaComponent, DocsTramitesModule]
})
export class DocsAperturaCuentaLineaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperVistaComponent, { static: false })
  lovOperacion: LovOperVistaComponent;

  //CONTROL DE REPORTES
  @ViewChild('documentContratoComponent', { static: false })
  public documentContratoComponent: DocsTramitesComponent;

  @ViewChild('documentBiometriaComponent', { static: false })
  public documentBiometriaComponent: DocsTramitesComponent;

  @ViewChild('documentResidenciaComponent', { static: false })
  public documentResidenciaComponent: DocsTramitesComponent;

  @ViewChild('documentTratamientoComponent', { static: false })
  public documentTratamientoComponent: DocsTramitesComponent;

  @ViewChild('documentSolIngresoComponent', { static: false })
  public documentSolIngresoComponent: DocsTramitesComponent;

  mensajeVacio = '';
  cdocumentotareaContrato: number = 15;
  cdocumentotareaBiometria: number = 16;
  cdocumentotareaResidenciaFiscal: number = 17;
  cdocumentotareaTratamientoDatos: number = 18;
  cdocumentotareaSolIngreso: number = 19;

  coperacionDocs: number = null;

  //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
  porcentajeCompresion: string = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisOperacion', 'VISOPERACION', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.lovOperacion.mfiltros.escuentadigital = true;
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
  public manejarDatosLovOperacionVista(resp: any) {
    this.coperacionDocs = null;
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
    this.mcampos.cmoneda = resp.OPERACION.cmoneda;

    setTimeout(() => {
      this.coperacionDocs = resp.OPERACION.coperacionvista;
    }, 100);
  }

  /**Muestra lov de operaciones */
  mostrarLovOperacionVista(): void {
    this.lovOperacion.showDialogPersona();
  }

  /**Retorno de lov de operaciones. */
  fijarLovOperacionVistaSelec(reg: any): void {
    this.coperacionDocs = null;
    if (reg.registro !== undefined) {
      this.mcampos.cmoneda = reg.registro.cmoneda;
      this.mcampos.coperacionvista = reg.registro.coperacion;

      setTimeout(() => {
        this.coperacionDocs = reg.registro.coperacion;
      }, 100);
    }
  }

}
