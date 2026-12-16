import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-tasas-segmento',
  templateUrl: 'tasasSegmento.html',
  standalone: true,
  imports: [SharedModule],
})
export class TasasSegmentoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public ltasareferencial: SelectItem[] = [{ label: '...', value: null }];

  public lsegmentos: SelectItem[] = [{ label: '...', value: null }];

  public lmonedas: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarSegmentoTasas', 'TCARSEGMENTOTASAS', false, true);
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
    this.registro.pk.verreg = 0;
    this.registro.pk.csaldo = 'INT-CAR';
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.margen', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TcarSegmento', 'nombre', 'nsegmento', 'i.pk=t.pk.csegmento');
    consulta.addSubquery('TgenMoneda', 'nombre', 'nmoneda', 'i.pk=t.pk.cmoneda');
    consulta.addSubquery('TgenTasareferencial', 'nombre', 'ntasareferencial', 'i.pk.cmoneda=t.pk.cmoneda and i.pk.ctasareferencial=t.ctasareferencial');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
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
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaTasaRef = super.crearConsulta('TgenTasareferencial', 'Y', 't.nombre', null, null);
    consultaTasaRef.cantidad = 50;
    this.addConsultaCatalogos('TASAREFERENCIAL', consultaTasaRef, this.ltasareferencial, super.llenaListaCatalogo, 'pk.ctasareferencial');

    const consultaSegmentos = super.crearConsulta('TcarSegmento', 'Y', 't.nombre', null, null);
    consultaSegmentos.cantidad = 50;
    this.addConsultaCatalogos('TCARSEGMENTO', consultaSegmentos, this.lsegmentos, super.llenaListaCatalogo, 'pk');

    const consultaTasas = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', null, null);
    consultaSegmentos.cantidad = 50;
    this.addConsultaCatalogos('TGENMONEDA', consultaTasas, this.lmonedas, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }
}
