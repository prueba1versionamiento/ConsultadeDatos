import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-tarea-autorizacion-param',
  templateUrl: 'tareaAutorizacionParam.html',
  standalone: true,
  imports: [SharedModule]
})
export class TareaAutorizacionParamComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public ltramites: SelectItem[] = [{ label: "...", value: null }];
  public ltareas: SelectItem[] = [{ label: '...', value: null }];
  public lmodulo: SelectItem[] = [{ label: '...', value: null }];

  ltramitesAux: any = [];
  ltareasAux: any = [];
  registroNuevo: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmTareaAutorizacionParam', 'TBPMTAREAAUTORIZACIONPARAM', false, true);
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
    this.registro.activo = false;
    this.registroNuevo = true;
  }

  actualizar() {
    super.actualizar();
    //Se llama a la funcion para actualizar los campos de la tabla
    this.llenarCamposTabla();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
    //Ejecuta el onchange para que llene los tramites y las ltarea
    this.registroNuevo = false;
    this.llenarModulosTareas({ value: registro.cmodulo });
    this.llenarTramitesTareas({ value: registro.pk.ctramite });
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TbpmTareaParam', 'nombre', 'nctareaproximo', 'i.pk=t.pk.ctareaproximo');
    consulta.addSubquery('TbpmTareaParam', 'nombre', 'nctareadestino', 'i.pk=t.ctareadestino');
    consulta.addSubquery('TgenModulo', 'nombre', 'ncmodulo', 'i.pk=t.cmodulo');
    consulta.addSubquery('TbpmTramiteParam', 'nombre', 'nctramite', 'i.pk=t.pk.ctramite');
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.cmodulo = this.mcampos.cmodulo;
    this.mfiltros.ctramite = this.mcampos.ctramite;
  }


  validaFiltrosConsulta(): boolean {
    return true;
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
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaTramiteParam = super.crearConsulta("TbpmTramiteParam", "Y", "t.pk", {}, {});
    consultaTramiteParam.cantidad = 500;
    this.addConsultaCatalogos("TRAMITEPARAM", consultaTramiteParam, this.ltramites, null, "pk");

    const consultaTareaparam = super.crearConsulta("TbpmTareaParam", "Y", "t.pk", {}, {});
    consultaTareaparam.cantidad = 500;
    this.addConsultaCatalogos("TAREAPARAM", consultaTareaparam, this.ltareas, null, "pk");

    const consultaModulo = super.crearConsulta('TgenModulo', 'Y', 't.nombre', null, { "pk": "in (select b.cmodulo from TbpmBaseConocimiento b)" }, null);
    consultaModulo.cantidad = 20;
    this.addConsultaCatalogos('LMODULOS', consultaModulo, this.lmodulo, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    let lparamstramite = resp.TRAMITEPARAM;
    if (lparamstramite) {
      this.ltramitesAux = lparamstramite;
    }

    let lparamstarea = resp.TAREAPARAM;
    if (lparamstarea) {
      this.ltareasAux = lparamstarea;
    }
  }

  llenarModuloConsulta() {
    this.ltramites = this.ltramitesAux.filter(o => { return o.cmodulo == this.mcampos.cmodulo })
      .map(o => { return { label: o.nombre, value: o.pk } });
    this.ltramites.unshift({ label: '...', value: null });
  }

  llenarTramiteConsulta() {
    this.ltareas = this.ltareasAux.filter(o => { return o.ctramite == this.mcampos.ctramite })
      .map(o => { return { label: o.nombre, value: o.pk } });
    this.ltareas.unshift({ label: '...', value: null });

    if (this.ltareas.length > 1) {
      this.consultar();
    }
  }

  llenarModulosTareas(event: any) {
    this.ltramites = this.ltramitesAux.filter(o => { return o.cmodulo === event.value })
      .map(o => { return { label: o.nombre, value: o.pk } });
    this.ltramites.unshift({ label: '...', value: null });
  }

  llenarTramitesTareas(event: any) {
    this.ltareas = this.ltareasAux.filter(o => { return o.ctramite === event.value })
      .map(o => { return { label: o.nombre, value: o.pk } });
    this.ltareas.unshift({ label: '...', value: null });
  }

  llenarCamposTabla() {
    const tareafiltrada = this.ltareasAux.find(o => { return o.pk === this.registro.pk.ctareaproximo });
    this.registro.mdatos.nctareaproximo = tareafiltrada?.nombre;
    const tareadestinofiltrada = this.ltareasAux.find(o => { return o.pk === this.registro.ctareadestino });
    this.registro.mdatos.nctareadestino = tareadestinofiltrada?.nombre;
    const modulofiltrado = this.lmodulo.find(o => { return o.value === this.registro.cmodulo });
    this.registro.mdatos.ncmodulo = modulofiltrado?.label;
    const tramitefiltrado = this.ltramitesAux.find(o => { return o.pk === this.registro.pk.ctramite });
    this.registro.mdatos.nctramite = tramitefiltrado?.nombre;
  }
}
