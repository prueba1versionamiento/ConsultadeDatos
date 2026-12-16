import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-definicion-estructuras',
  templateUrl: 'definicionEstructuras.html',
  standalone: true,
  imports: [SharedModule]
})
export class DefinicionEstructurasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lRegEntidad: SelectItem[] = [{ label: '...', value: null }];
  public lfrecuencia: SelectItem[] = [{ label: '...', value: null }];
  public lferiado: SelectItem[] = [{ label: '...', value: null }];

  nFrecuencia: string;
  cFrecuencia: number;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TregEstructura', 'ESTRUCTURA', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
    this.llenarFeriado();
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
    if (this.estaVacio(this.mfiltrosigual.pk_centidad)) {
      this.mostrarMensajeError('ENTIDAD REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.centidad = this.mfiltrosigual.pk_centidad;
    this.registro.activo = 1;
    this.registro.feriados = this.lferiado[0].value;
    this.registro.mdatos.nombreFrecuencia = this.nFrecuencia;
    this.registro.cfrecuencia = this.cFrecuencia;
  }

  actualizar() { // Cuando doy confirmar se ejecuta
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
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    this.mfiltros.activo = 1;
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TregFrecuencia', 'nombre', 'nombreFrecuencia', 'i.pk = t.cfrecuencia');
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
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
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  llenarFeriado() {
    this.lferiado = [];
    this.lferiado.push({ label: 'No', value: 0 });
    this.lferiado.push({ label: 'Si', value: 1 });
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const mfiltrosRegEntidad: any = { 'activo': 1 };
    const consultaRegEntidad = super.crearConsulta('TregEntidad', 'Y', 't.nombre', mfiltrosRegEntidad, {});
    this.addConsultaCatalogos('ENTIDADES', consultaRegEntidad, this.lRegEntidad, this.llenarRegEntidad, 'pk', this.componentehijo);

    const consultaFrecuencia = super.crearConsulta('TregFrecuencia', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('FRECUENCIAS', consultaFrecuencia, this.lfrecuencia, this.llenarFrecuencia, 'pk', this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

  public llenarRegEntidad(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.mfiltrosigual.pk_centidad = pLista[0].value;
    componentehijo.consultar();
  }

  public llenarFrecuencia(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.nFrecuencia = pLista[0].label;
    componentehijo.cFrecuencia = pLista[0].value;
  }

  public cambiarFrecuencia(event: any) {
    for (const i in this.lfrecuencia) {
      if (this.lfrecuencia[i].value === event.value) {
        this.registro.mdatos.nombreFrecuencia = this.lfrecuencia[i].label;
        this.registro.cfrecuencia = this.lfrecuencia[i].value;
      }
    }
  }

  public cambiarFeriado(event: any) {
    for (const i in this.lferiado) {
      if (this.lferiado[i].value === Number(event.value)) {
        this.registro.feriados = this.lferiado[i].value;
      }
    }
  }

}
