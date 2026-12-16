import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovComponentesNegocioComponent } from '../../lov/componentesnegocio/componentes/lov.componentesNegocio.component';
import { LovTransaccionesComponent } from '../../lov/transacciones/componentes/lov.transacciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-comp-consulta',
  templateUrl: 'componentesIntegracion.html',
  standalone: true,
  imports: [SharedModule, LovTransaccionesComponent, LovComponentesNegocioComponent],
})
export class ComponentesIntegracionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  @ViewChild(LovComponentesNegocioComponent, { static: false })
  private lovCompNegocio: LovComponentesNegocioComponent;

  public lcanales: SelectItem[] = [{ label: '...', value: null }];

  public lacciones: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenCompIntegracion', 'COMPINTEGRACION', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    const consCanal = super.crearConsulta('TgenCanales', 'Y', 't.nombre', {}, {});
    consCanal.cantidad = 50;

    this.addConsultaCatalogos('CANALES', consCanal, this.lcanales, this.llenarAcciones, 'pk', this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_ccanal) || this.estaVacio(this.mfiltros.pk_cmodulo)) {
      this.mostrarMensajeError('FILTROS REQUERIDOS');
      return;
    }
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccanal = this.mfiltros.pk_ccanal;
    this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
    this.registro.pk.ctransaccion = this.mfiltros.pk_ctransaccion;
    this.registro.pk.caccion = this.mfiltros.pk_caccion;
    this.registro.mdatos.nmodulo = this.mcampos.nmodulo;
    this.registro.mdatos.ntransaccion = this.mcampos.ntransaccion;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cmodulo, t.pk.ctransaccion, t.orden', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk=t.pk.cmodulo');
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.cmodulo=t.pk.cmodulo and i.pk.ctransaccion=t.pk.ctransaccion');
    consulta.addSubquery('TgenComponente', 'descripcion', 'desccomponente', 'i.pk=t.ccomponente');

    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    const result = !this.estaVacio(this.mfiltros.pk_cmodulo) && !this.estaVacio(this.mfiltros.pk_caccion);
    if (!result) {
      this.mostrarMensajeError(this.msgfiltrosreq);
    }
    return result;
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

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog();
  }

  /**Retorno de lov de transacciones. */
  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nmodulo = reg.registro.mdatos.nmodulo;
      this.mcampos.ntransaccion = reg.registro.nombre;
      this.mfiltros.pk_cmodulo = reg.registro.pk.cmodulo;
      this.mfiltros.pk_ctransaccion = reg.registro.pk.ctransaccion;

      this.consultarCatalogos();
    }
  }

  /**Muestra lov de componentes de negocio */
  mostrarLovCompNegocio(): void {
    this.lovCompNegocio.mfiltros.cdetalle = 'MAN';
    this.lovCompNegocio.mdesabilitaFiltros['cdetalle'] = true;

    this.lovCompNegocio.showDialog();
  }

  /**Retorno de lov de componentes de negocio */
  fijarLovCompNegocioSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccomponente = reg.registro.pk;
      this.registro.mdatos.desccomponente = reg.registro.descripcion;
    }
  }

  consultaCombo() {
    if (!this.formFiltros.valid) {
      this.mostrarMensajeError('FILTROS REQUERIDOS');
      return;
    }
    this.consultar();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const mfiltros: any = {};
    mfiltros.pk_cmodulo = this.mfiltros.pk_cmodulo;
    mfiltros.pk_ctransaccion = this.mfiltros.pk_ctransaccion;

    const consaccion = super.crearConsulta('TgenTransaccionAccion', 'Y', 't.nombre', mfiltros, {});
    consaccion.cantidad = 50;
    this.addConsultaCatalogos('ACCION', consaccion, this.lacciones, this.llenaListaCatalogo, 'pk.caccion', this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

  public llenarAcciones(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);

    componentehijo.mfiltros.pk_ccanal = 'OFI';
  }

}
