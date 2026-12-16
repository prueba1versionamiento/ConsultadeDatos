import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-cupo-agencia',
  templateUrl: 'cupoAgencia.html',
  standalone: true,
  imports: [SharedModule]
})
export class CupoAgenciaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lsucursales: SelectItem[] = [{ label: "...", value: null }];
  public lagenciastotal: any = [];
  public lagencias: SelectItem[] = [{ label: "...", value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmCupoAgencia', 'TBPMCUPOAGENCIA', false, true);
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
    this.registro.pk = {
      ccompania: this.appService.dtoServicios.mradicacion.ccompania,
      csucursal: null,
      cagencia: null
    };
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

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenSucursal', 'nombre', 'nSucursal', 'i.pk.csucursal=t.pk.csucursal and i.pk.ccompania=t.pk.ccompania');
    consulta.addSubquery('TgenAgencia', 'nombre', 'nAgencia', 'i.pk.cagencia=t.pk.cagencia and i.pk.csucursal=t.pk.csucursal and i.pk.ccompania=t.pk.ccompania');
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_csucursal = this.mcampos.csucursal;
    this.mfiltros.pk_cagencia = this.mcampos.cagencia;
  }


  validaFiltrosConsulta(): boolean {
    return true;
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

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos("SUCURSAL", consultaSucursal, this.lsucursales, super.llenaListaCatalogo, "pk.csucursal");

    const consultaAgencia = super.crearConsulta("TgenAgencia", "Y", "t.nombre", {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos("AGENCIA", consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo,);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (resp.AGENCIA && resp.SUCURSAL) {
      this.consultar();
    }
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
