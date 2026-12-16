import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { RubroConceptoComponent } from './rubroConcepto.component';
import { LovConceptoRegistroComponent } from '../../lov/conceptoregistro/componentes/lov.conceptoRegistro.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-conceptos',
  templateUrl: 'conceptos.html',
  standalone: true,
  imports: [SharedModule, LovConceptoRegistroComponent, RubroConceptoComponent],
})
export class ConceptosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(RubroConceptoComponent, { static: false })
  public rubroConcepto: RubroConceptoComponent;

  @ViewChild(LovConceptoRegistroComponent, { static: false })
  private lovConceptoRegistro: LovConceptoRegistroComponent;

  public lmodulos: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TmonConcepto', 'CONCEPTOS', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_cmodulo)) {
      this.mostrarMensajeError('MÓDULO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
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
    this.rubroConcepto.mcampos.pk_cconcepto = registro.pk.cconcepto;
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    this.addConsultaPorAlias(this.alias, consulta);

    const consultaRubro = this.rubroConcepto.crearDtoConsulta();
    this.addConsultaPorAlias(this.rubroConcepto.alias, consultaRubro);
  }

  private fijarFiltrosConsulta() {
    this.rubroConcepto.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta() && this.rubroConcepto.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.rubroConcepto.postQuery(resp);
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
    super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.rubroConcepto.alias, this.rubroConcepto.getMantenimiento(2));
  }

  validaGrabar() {
    return super.validaGrabar() && this.rubroConcepto.validaGrabar();
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    this.rubroConcepto.postCommit(resp, this.getDtoMantenimiento(this.rubroConcepto.alias));
  }

  mostrarLovConcepto(): void {
    this.lovConceptoRegistro.showDialog();
  }

  fijarLovConceptoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nconcepto = reg.registro.nombre;
      this.mfiltros.pk_cconcepto = reg.registro.pk.cconcepto;
      this.rubroConcepto.mfiltros.pk_cconcepto = reg.registro.pk.cconcepto;
      this.consultar();
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', {}, {});
    consultamod.cantidad = 100;
    this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }
}
