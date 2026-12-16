import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-monto-maximo-rol-agencia',
  templateUrl: 'montomaximorolagencia.html',
  standalone: true,
  imports: [SharedModule]
})
export class MontoMaximoRolAgenciaComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lroles: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: any[] = [];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcajMontoMaximoRolAgencia', 'TCAJMONTOMAXIMOROLAGENCIA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    if (!this.validaFiltrosConsulta()) {
      return;
    }
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.pk.csucursal = this.mfiltrosigual.pk_csucursal;
    this.registro.mdatos.nsucursal = this.mcampos.nsucursal;
    this.registro.activo = true;
  }


  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltrosigual.pk_csucursal)) {
      this.mostrarMensajeError('FILTRO DE SUCURSAL REQUERIDO');
      return false;
    }
    return true;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TsegRol', 'nombre', 'nrol', 'i.pk.crol=t.pk.crol and i.pk.ccompania=t.pk.ccompania');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.pk.csucursal and i.pk.ccompania=t.pk.ccompania');
    consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.csucursal=t.pk.csucursal and i.pk.ccompania=t.pk.ccompania and i.pk.cagencia = t.pk.cagencia');
    consulta.cantidad = 10;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  /** Se llama automaticamente luego de ejecutar una consulta. */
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

    const consultaRol = super.crearConsulta('TsegRol', 'Y', 't.nombre', {}, {});
    consultaRol.cantidad = 100;
    this.addConsultaCatalogos('PERFILES', consultaRol, this.lroles, super.llenaListaCatalogo, 'pk.crol', null);


    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 1000;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);

    this.ejecutarConsultaCatalogos();
  }

  filtrarsucursal(event: any, reg: any) {
    const sucursal = this.lsucursales.find(src => src.value === event.value);
    this.mcampos.nsucursal = sucursal.label;

    this.lagencias = [{ label: '...', value: null }];
    const sucursalfiltro = this.lagenciastotal.filter(item => item.value.csucursal === event.value)
      .map(item => ({
        label: item.label,
        value: item.value.cagencia
      }));

    this.lagencias = this.lagencias.concat(sucursalfiltro);
  }

  fijaragencia(event: any, reg: any) {
    const agencia = this.lagencias.find(src => src.value === event.value);
    reg.mdatos.nagencia = agencia.label;
  }

  fijarrol(event: any, reg: any) {
    const rol = this.lroles.find(src => src.value === event.value);
    reg.mdatos.nrol = rol.label;
  }
}
