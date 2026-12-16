import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-agencias-zona',
  templateUrl: 'agenciasZona.html',
  standalone: true,
  imports: [SharedModule]
})
export class AgenciasZonaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  lzonas: SelectItem[] = [{ label: "...", value: null }];
  lsucursales: SelectItem[] = [{ label: "...", value: null }];
  lagenciastotal: any = [];
  lagencias: SelectItem[] = [{ label: "...", value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenAgenciasZona', 'TGENAGENCIASZONA', false, true);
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
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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
    //Aqui que toma el registro se llama al metodo para cargar las agencias
    this.fijarListaAgencias(registro.pk.csucursal);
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.czona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenSucursal', 'nombre', 'ncsucursal', 'i.pk.csucursal=t.pk.csucursal and i.pk.ccompania=t.pk.ccompania');
    consulta.addSubquery('TgenAgencia', 'nombre', 'ncagencia', 'i.pk.cagencia=t.pk.cagencia and i.pk.csucursal=t.pk.csucursal and i.pk.ccompania=t.pk.ccompania');
    consulta.addSubquery('TgenZona', 'nombre', 'nczona', 'i.pk.czona = t.pk.czona and i.pk.ccompania=t.pk.ccompania');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_czona = this.mcampos.czona;
    this.mfiltros.pk_csucursal = this.mcampos.csucursal;
    this.mfiltros.pk_cagencia = this.mcampos.cagencia;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultazona = super.crearConsulta("TgenZona", "Y", "t.nombre", {}, {});
    consultazona.cantidad = 100;
    this.addConsultaCatalogos("ZONAS", consultazona, this.lzonas, super.llenaListaCatalogo, "pk.czona");

    const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos("SUCURSAL", consultaSucursal, this.lsucursales, super.llenaListaCatalogo, "pk.csucursal");

    const consultaAgencia = super.crearConsulta("TgenAgencia", "Y", "t.nombre", {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos("AGENCIA", consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo,);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {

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

  cambiarSucursal(event: any) {
    if (this.estaVacio(event?.value)) {
      this.mcampos.cagencia = null;
      return;
    }

    this.fijarListaAgencias(Number(event.value));
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
        }
      }
    }
  }

}
