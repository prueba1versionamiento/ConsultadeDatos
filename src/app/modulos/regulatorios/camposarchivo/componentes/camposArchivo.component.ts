import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

import { LovDefinicionEstructurasComponent } from '../../lov/lovdefinicionestructuras/componentes/lov.definicionEstructuras.component';
import { SharedModule } from '@cima/util/shared/shared.module';

enum TipoDato {
  String = <any>'java.lang.String',
  Date = <any>'java.util.Date',
  BigDecimal = <any>'java.math.BigDecimal',
  Integer = <any>'java.lang.Integer',
  Long = <any>'java.lang.Long'
}


@Component({
  selector: 'app-campos-archivo',
  templateUrl: 'camposArchivo.html',
  standalone: true,
  imports: [SharedModule, LovDefinicionEstructurasComponent]
})
export class CamposArchivoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lRegEntidad: SelectItem[] = [{ label: '...', value: null }];
  public lrequerido: SelectItem[] = [{ label: '...', value: null }];
  public ltipodato: SelectItem[] = [{ label: '...', value: null }];

  nFrecuencia: string;
  cFrecuencia: number;



  @ViewChild(LovDefinicionEstructurasComponent, { static: false })
  private lovDefEstructuras: LovDefinicionEstructurasComponent;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TregArchivoCampos', 'ARCHIVOCAMPOS', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.llenarRequerido();
    this.llenarTipoDato();
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
    if (this.estaVacio(this.mfiltros.pk_centidad)) {
      this.mostrarMensajeError('ENTIDAD REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mfiltros.pk_cestructura)) {
      this.mostrarMensajeError('ESTRUCTURA REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.centidad = this.mfiltros.pk_centidad;
    this.registro.pk.cestructura = this.mfiltros.pk_cestructura;
    this.registro.mdatos.nombreFrecuencia = this.nFrecuencia;
    this.registro.cfrecuencia = this.cFrecuencia;
    this.registro.requerido = this.lrequerido[0].value;
    this.registro.tipodato = this.ltipodato[0].value;
    this.registro.mdatos.nombretipodato = this.ltipodato[0].label;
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

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ccampo', this.mfiltros, this.mfiltrosesp);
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
    for (const re of this.lregistros) {
      re.mdatos.nombretipodato = TipoDato[re.tipodato];
    }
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

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    this.ejecutarConsultaCatalogos();
  }

  public llenarRegEntidad(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.mfiltros.pk_centidad = pLista[0].value;
  }

  public llenarFrecuencia(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.nFrecuencia = pLista[0].label;
    componentehijo.cFrecuencia = pLista[0].value;
  }
  /**Muestra lov de Definicion de Estructuras */
  mostrarLovDefEstructuras(): void {
    this.lovDefEstructuras.showDialog();
  }
  /**Retorno de lov de usuarios. */
  fijarLovDefEstructurasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_centidad = reg.registro.pk.centidad;
      this.mfiltros.pk_cestructura = reg.registro.pk.cestructura;
      this.mfiltros.pk_ccampos = reg.registro.pk.ccampos;
      this.mcampos.nombre = reg.registro.nombre;
      this.consultar();
    }
  }

  llenarRequerido() {
    this.lrequerido = [];
    this.lrequerido.push({ label: 'Si', value: 1 });
    this.lrequerido.push({ label: 'No', value: 0 });
  }

  llenarTipoDato() {
    this.ltipodato = [];
    this.ltipodato.push({ label: TipoDato[TipoDato.String], value: TipoDato.String });
    this.ltipodato.push({ label: TipoDato[TipoDato.Date], value: TipoDato.Date });
    this.ltipodato.push({ label: TipoDato[TipoDato.BigDecimal], value: TipoDato.BigDecimal });
    this.ltipodato.push({ label: TipoDato[TipoDato.Integer], value: TipoDato.Integer });
    this.ltipodato.push({ label: TipoDato[TipoDato.Long], value: TipoDato.Long });
  }
  public cambiarRequerido(event: any) {
    for (const i in this.lrequerido) {
      if (this.lrequerido[i].value === Number(event.value)) {
        this.registro.requerido = this.lrequerido[i].value;
      }
    }
  }
  public cambiarTipoDato(event: any) {
    for (const i in this.ltipodato) {
      if (this.ltipodato[i].value === event.value) {
        this.registro.tipodato = this.ltipodato[i].value;
        this.registro.mdatos.nombretipodato = this.ltipodato[i].label;
      }
    }
  }

}


