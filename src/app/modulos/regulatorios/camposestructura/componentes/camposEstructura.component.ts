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
  selector: 'app-campos-estructura',
  templateUrl: 'camposEstructura.html',
  standalone: true,
  imports: [SharedModule, LovDefinicionEstructurasComponent]
})
export class CamposEstructuraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lRegEntidad: SelectItem[] = [{ label: '...', value: null }];
  public lrequerido: SelectItem[] = [{ label: '...', value: null }];
  public lnegativos: SelectItem[] = [{ label: '...', value: null }];
  public lactivo: SelectItem[] = [{ label: '...', value: null }];
  public lmayusculas: SelectItem[] = [{ label: '...', value: null }];
  public ltipodato: SelectItem[] = [{ label: '...', value: null }];

  nFrecuencia: string;
  cFrecuencia: number;

  @ViewChild(LovDefinicionEstructurasComponent, { static: false })
  private lovDefEstructuras: LovDefinicionEstructurasComponent;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TregEstructuraCampos', 'ESTRUCTURACAMPOS', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.llenarMayusculas();
    this.llenarActivo();
    this.llenarRequerido();
    this.llenarTipoDato();
    this.llenarNegativos();
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
    if (this.estaVacio(this.mfiltrosigual.pk_centidad)) {
      this.mostrarMensajeError('ENTIDAD REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mfiltrosigual.pk_cestructura)) {
      this.mostrarMensajeError('ESTRUCTURA REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.centidad = this.mfiltrosigual.pk_centidad;
    this.registro.pk.cestructura = this.mfiltrosigual.pk_cestructura;
    this.registro.mdatos.nombreFrecuencia = this.nFrecuencia;
    this.registro.cfrecuencia = this.cFrecuencia;
    this.registro.activo = 1;
    this.registro.requerido = this.lrequerido[0].value;
    this.registro.mayusculas = this.lmayusculas[0].value;
    this.registro.tipodato = this.ltipodato[0].value;
    this.registro.permitenegativos = this.lnegativos[1].value;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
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
    componentehijo.mfiltrosigual.pk_centidad = pLista[0].value;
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
      this.mfiltrosigual.pk_centidad = reg.registro.pk.centidad;
      this.mfiltrosigual.pk_cestructura = reg.registro.pk.cestructura;
      this.mfiltrosigual.pk_ccampos = reg.registro.pk.ccampos;
      this.mcampos.nombre = reg.registro.nombre;
      this.consultar();
    }
  }

  llenarMayusculas() {
    this.lmayusculas = [];
    this.lmayusculas.push({ label: 'Si', value: 1 });
    this.lmayusculas.push({ label: 'No', value: 0 });
  }

  llenarRequerido() {
    this.lrequerido = [];
    this.lrequerido.push({ label: 'Si', value: 1 });
    this.lrequerido.push({ label: 'No', value: 0 });
  }

  llenarNegativos() {
    this.lnegativos = [];
    this.lnegativos.push({ label: 'Si', value: 1 });
    this.lnegativos.push({ label: 'No', value: 0 });
  }

  llenarActivo() {
    this.lactivo = [];
    this.lactivo.push({ label: 'Activo', value: 1 });
    this.lactivo.push({ label: 'Inactivo', value: 0 });
  }

  llenarTipoDato() {
    this.ltipodato = [];
    this.ltipodato.push({ label: TipoDato[TipoDato.String], value: TipoDato.String });
    this.ltipodato.push({ label: TipoDato[TipoDato.Date], value: TipoDato.Date });
    this.ltipodato.push({ label: TipoDato[TipoDato.BigDecimal], value: TipoDato.BigDecimal });
    this.ltipodato.push({ label: TipoDato[TipoDato.Integer], value: TipoDato.Integer });
    this.ltipodato.push({ label: TipoDato[TipoDato.Long], value: TipoDato.Long });
  }
  public cambiarActivo(event: any) {
    for (const i in this.lactivo) {
      if (this.lactivo[i].value === Number(event.value)) {
        this.registro.activo = this.lactivo[i].value;
      }
    }
  }
  public cambiarRequerido(event: any) {
    for (const i in this.lrequerido) {
      if (this.lrequerido[i].value === Number(event.value)) {
        this.registro.requerido = this.lrequerido[i].value;
      }
    }
  }
  public cambiarMayusculas(event: any) {
    for (const i in this.lmayusculas) {
      if (this.lmayusculas[i].value === Number(event.value)) {
        this.registro.mayusculas = this.lmayusculas[i].value;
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
  public cambiarNegativos(event: any) {
    for (const i in this.lnegativos) {
      if (this.lnegativos[i].value === Number(event.value)) {
        this.registro.permitenegativos = this.lnegativos[i].value;
      }
    }
  }

}

