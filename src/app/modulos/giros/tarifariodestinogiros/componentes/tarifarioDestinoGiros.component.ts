import { LovImpuestosGirosComponent } from './../../lov/impuestos/componentes/lov.impuestos.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovImpuestosGirosModule } from '../../lov/impuestos/impuestos.module';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-tarifario-destino',
  templateUrl: 'tarifarioDestinoGiros.html',
  standalone: true,
  imports: [SharedModule, LovImpuestosGirosModule],
})
export class TarifarioDestinoGirosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovimp', { static: false })
  private lovIvaGiro: LovImpuestosGirosComponent;

  @ViewChild('lovsa', { static: false })
  private lovSdGiro: LovImpuestosGirosComponent;

  public lgirodestino: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcajGiroDestinoTarifario', 'GIRODESTINOTARIFARIO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_cdestino)) {
      this.mostrarMensajeError('DESTINO DEL GIRO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.cdestino = this.mfiltros.pk_cdestino;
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
    if (this.estaVacio(this.mfiltros.pk_cdestino)) {
      this.mostrarMensajeError('DESTINO DEL GIRO REQUERIDO');
      return;
    }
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenImpuesto', 'porcentaje', 'ivaporcentaje', 'i.pk = t.cimpuestoiva');
    consulta.addSubquery('TgenImpuesto', 'porcentaje', 'sdporcentaje', 'i.pk = t.cimpuestosd');
    consulta.addSubquery('TgenImpuesto', 'nombre', 'niva', 'i.pk = t.cimpuestoiva');
    consulta.addSubquery('TgenImpuesto', 'nombre', 'nsd', 'i.pk = t.cimpuestosd');
    consulta.addSubquery('TcajGiroDestino', 'pk', 'cdestino', 'i.pk = t.pk.cdestino');
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    // this.registro.pk.cdestino = this.registro.mdatos.cdestino;
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.registro.pk.cdestino)) {
      this.mostrarMensajeError('FILTROS REQUERIDOS');
      return;
    }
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
    if (resp.cod == 'OK') {
      this.enproceso = false;
      this.consultar();
    }
  }

  mostrarLovIvaGiro(): void {
    this.lovIvaGiro.mfiltros.cpadre = 19;
    this.lovIvaGiro.consultar();
    this.lovIvaGiro.showDialog();
  }

  fijarLovIvaGiro(reg: any): void {
    this.registro.cimpuestoiva = reg.registro.pk;
    this.registro.mdatos.niva = reg.registro.nombre;
  }

  mostrarLovSdGiro(): void {
    this.lovSdGiro.mfiltros.cpadre = 40;
    this.lovSdGiro.consultar();
    this.lovSdGiro.showDialog();
  }

  fijarLovSdGiro(reg: any): void {
    this.registro.cimpuestosd = reg.registro.pk;
    this.registro.mdatos.nsd = reg.registro.nombre;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaGiroDest = super.crearConsulta('TcajGiroDestino', 'Y', 't.nombre', {}, {});
    consultaGiroDest.cantidad = 20;
    this.addConsultaCatalogos('GIRODESTINO', consultaGiroDest, this.lgirodestino, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public cambiarDestinoGiro(cdestino: any) {
    if (this.estaVacio(cdestino)) {
      this.registro.pk = null;
      this.consultar();
    } else {
      this.limpiarMensajes();
      this.registro.pk = cdestino;
      this.consultar();
    }
  }
}
