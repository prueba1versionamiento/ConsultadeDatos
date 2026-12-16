import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';



@Component({
  selector: 'app-tic-concepto',
  templateUrl: 'ticConcepto.html',
  standalone: true,
  imports: [SharedModule, LovModulosComponent]
})
export class EstatusComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovModulosComponent, { static: false })
  private lovmodulo: LovModulosComponent;

  public ltipotickets: SelectItem[] = [{ label: '...', value: null }];

  public ltiporeclamo: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TticConcepto', 'CONCEPTO', false, false);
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
    this.mcampos.cmodulo = null;
    this.mcampos.nmodulo = null;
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
    this.mcampos.cmodulo = registro.cmodulo;
    this.mcampos.nmodulo = registro.mdatos.nmodulo;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.cmodulo');
    consulta.addSubquery('TticTipoTicket', 'nombre', 'ntipoticket', 'i.pk = t.ctipoticket');
    consulta.addSubquery('TticTipoReclamo', 'nombre', 'ntiporeclamo', 'i.pk = t.ctiporeclamo');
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

  mostrarLovModulo(): void {
    this.lovmodulo.showDialog();
  }

  fijarLovModulo(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cmodulo = reg.registro.pk;
      this.mcampos.nmodulo = reg.registro.nombre;

      this.registro.cmodulo = reg.registro.pk;
    }
  }


  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaTipoTicket = super.crearConsulta('TticTipoTicket', 'Y', 't.nombre', null, null, null);
    consultaTipoTicket.cantidad = 20;
    this.addConsultaCatalogos('TIPOTICKET', consultaTipoTicket, this.ltipotickets, super.llenaListaCatalogo, 'pk');

    const consultaTipoReclamo = super.crearConsulta('TticTipoReclamo', 'Y', 't.nombre', null, null, null);
    consultaTipoReclamo.cantidad = 20;
    this.addConsultaCatalogos('TIPORECLAMO', consultaTipoReclamo, this.ltiporeclamo, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

}
