import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovDocTipoDocComponent } from '@cima/modulos/documentos/lov/doctipodoc/componentes/lov.docTipoDoc.component';
import { environment } from 'src/environments/environment';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-tarea-requisito-param',
  templateUrl: 'tareaDocumentParam.html',
  standalone: true,
  imports: [SharedModule, LovDocTipoDocComponent]
})
export class TareaDocumentParamComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovDocTipoDocComponent, { static: false })
  private lovDocTipoDoc: LovDocTipoDocComponent;

  public lrequisitos: SelectItem[] = [{ label: "...", value: null }];
  public ltransaccion: SelectItem[] = [{ label: '...', value: null }];
  public lmodulo: SelectItem[] = [{ label: '...', value: null }];
  public ltramiteaux: SelectItem[] = [{ label: '...', value: null }];
  public ltareaAux: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmTareaDocumentoParam', 'DOCUMENTOS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    this.registro.fingreso = this.appService.dtoServicios.mradicacion.fcontable;
    this.registro.ctarea = this.mfiltros.ctarea;
    this.registro.activo = true;
    this.registro.subirgestor = false;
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
  public ejecutarCons(event) {
    this.consultar();
  }


  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TdocModelo', 'nombre', 'nmodelo', 'i.pk=t.cmodelo');
    consulta.addSubquery('TdocTipoDocumento', 'nombre', 'ntipodocumento', 'i.pk.ctipodocumento=t.ctipodocumento and i.pk.cmodelo = t.cmodelo');
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  public consultarSiguiente() {
    super.consultarSiguiente({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  public consultarAnterior() {
    super.consultarAnterior({ baseurl: environment.ZIMA_TRAMITES_API });
  }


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
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    //super.grabar();
    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


  /* LOV TIPODOCUMENTO */
  mostrarLovTipoDocumento(): void {
    this.lovDocTipoDoc.showDialog();
  }

  fijarLovTipoDocumento(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nmodelo = reg.registro.mdatos.nmodelo;
      this.registro.mdatos.ntipodocumento = reg.registro.nombre;
      this.registro.cmodelo = reg.registro.pk.cmodelo;
      this.registro.ctipodocumento = reg.registro.pk.ctipodocumento;
    }
  }

  onChangeModulo() {
    this.mcampos.ctramite = null;
    this.mfiltros.ctarea = null;
    this.consultarCatalogoTramite();
  }

  /* consulta lista de tramites segun el modulo para el mfiltros*/
  consultarCatalogoTramite(): any {
    this.encerarConsultaCatalogos();

    const consultaTipoTran = super.crearConsulta('TbpmTramiteParam', 'Y', 't.nombre', { "cmodulo": this.mcampos.cmodulo }, null, null);
    consultaTipoTran.cantidad = 100;
    this.addConsultaCatalogos('LTRAMITE', consultaTipoTran, this.ltramiteaux, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos({ autoconscatalogo: false, baseurl: environment.ZIMA_TRAMITES_API });
  }

  onChangeTramite() {
    this.mfiltros.ctarea = null;
    this.consultarCatalogoTarea();
  }


  /* consulta lista de tramites segun el modulo para el mfiltros*/
  consultarCatalogoTarea(): any {
    this.encerarConsultaCatalogos();

    let filtro: any = {};
    filtro.cmodulo = this.mcampos.cmodulo;
    filtro.ctramite = this.mcampos.ctramite;

    const consultaTipoTran = super.crearConsulta('TbpmTareaParam', 'Y', 't.nombre', filtro, null, null);
    consultaTipoTran.cantidad = 100;
    this.addConsultaCatalogos('LTAREA', consultaTipoTran, this.ltareaAux, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos({ autoconscatalogo: false, baseurl: environment.ZIMA_TRAMITES_API });
  }



  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaRequisitos = super.crearConsulta("TbpmRequisitos", "Y", "t.pk", {}, {});
    consultaRequisitos.addSubqueryPorSentencia('select p.nombre from TdocTipoDocumento p where (p.pk.cmodelo, p.pk.ctipodocumento) = (select o.cmodelo, o.ctipodocumento from TbpmRequisitos o where o.pk = t.pk)', 'ntipodocumento');
    this.addConsultaCatalogos("REQUISITOSCATALOGO", consultaRequisitos, this.lrequisitos, null, "pk");

    const consultaTdocTransaccion = super.crearConsulta("TdocTipoTransaccion", "Y", "t.pk", null, null, null);
    consultaTdocTransaccion.addSubqueryPorSentencia(`select p.nombre from TdocTipoDocumento p where p.pk.cmodelo =t.cmodelo and  p.pk.ctipodocumento = t.ctipodocumento`, 'ntransaccion');
    this.addConsultaCatalogos("DOCTRANSACCION", consultaTdocTransaccion, this.ltransaccion, null, "pk");


    const consultaModulo = super.crearConsulta('TgenModulo', 'Y', 't.nombre', null, { "pk": "in (select b.cmodulo from TbpmBaseConocimiento b)" }, null);
    consultaModulo.cantidad = 20;
    this.addConsultaCatalogos('LMODULOS', consultaModulo, this.lmodulo, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

}
