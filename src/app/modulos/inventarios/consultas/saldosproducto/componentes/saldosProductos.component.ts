import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovOperInventarioComponent } from '@cima/modulos/inventarios/lov/oper/componentes/lov.operInventario.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-saldos-productos',
  templateUrl: 'saldosProductos.html',
  standalone: true,
  imports: [SharedModule, LovOperInventarioComponent, JasperModule]
})
export class SaldosProductosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lbodega: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'SALDOINVENTARIO', false, false);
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
    super.selectRegistro(registro); this.integerToDate
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'SALDOINVENTARIO';
    this.rqConsulta.fdesde = this.fechaToInteger(this.mcampos.finicio);
    this.rqConsulta.fhasta = this.fechaToInteger(this.mcampos.ffin);
    this.rqConsulta.coperacion = this.mcampos.coperacion;
    this.rqConsulta.cbodega = this.mcampos.cbodega;
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mcampos.coperacion)) {
      this.mostrarMensajeError("FALTA SELECCIONAR LA OPERACION");
      return false;
    }
    return super.validaFiltrosConsulta();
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

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const mfiltrosigual = this.tran == 50 ? {} : { csucursal: this.appService.dtoServicios.mradicacion.csucursal };
    const consultaBodega = super.crearConsulta('TinvBodega', 'Y', 't.nombre', {}, {}, mfiltrosigual);
    consultaBodega.cantidad = 100;
    this.addConsultaCatalogos('BODEGA', consultaBodega, this.lbodega, super.llenaListaCatalogo, 'pk', this.componentehijo, true);

    this.ejecutarConsultaCatalogos();
  }

  /**Retorno de lov de operacion de vista. */
  fijarLovOperacionInventarioSelec(reg: any): void {
    this.mcampos.coperacion = Number(reg.registro.coperacion);
    this.mcampos.nombre = reg.registro.nombre;
  }

  /**
   * La consulta se ejecuta en lov de operaciones de inventario y devuelve en este metodo
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = Number(resp.OPERACION[0].coperacion);
  }

  descargarReporte(): void {
    this.jasper.nombreReporteJasper = '30/inventario_suministros.jasper';
    this.jasper.nombreArchivo = 'INVENTARIO_SUMINISTROS';
    this.jasper.parametros.fdesde = this.fechaToInteger(this.mcampos.finicio);
    this.jasper.parametros.fhasta = this.fechaToInteger(this.mcampos.ffin);
    this.jasper.parametros.coperacion = this.mcampos.coperacion;
    this.jasper.parametros.cbodega = this.mcampos.cbodega;
    const [bodega] = this.lbodega.filter(reg => { return reg.value == this.mcampos.cbodega });
    this.jasper.parametros.nbodega = bodega.label;
    this.jasper.parametros.nproducto = this.mcampos.nombre;


    this.jasper.generaReporteCore();
  }

}
