import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovEmpleadoComponent } from '@cima/modulos/talentohumano/lov/empleado/componentes/lov.empleado.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';

@Component({
  selector: 'app-contribuyente-contrato',
  templateUrl: 'contribuyentecontrato.html',
  standalone: false
})
export class ContribuyenteContratoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  @ViewChild('lovFuncionarios', { static: false })
  public lovFuncionarios: LovEmpleadoComponent;

  public todosContratos = true;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'COMPROBANTESNOMAYORIZADOS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    //this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }


  // Inicia CONSULTA *********************
  consultar() {
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = [];
    this.rqMantenimiento.fejecucion = super.fechaToInteger(this.mcampos.fdesde);
    super.grabar();
  }

  public postCommit(resp: any) {
    this.limpiarMensajes();
    this.generarReporte();
  }

  // Actualiza sucursal de inicio y fin.
  public actualizarTodasSucursales() {
    if (this.todosContratos) {
      this.mcampos.sucinicio = this.mcampos.resp.sucinicio;
      this.mcampos.sucfin = this.mcampos.resp.sucfin;
    }
  }





  consultarCatalogos(): void {

  }


  descargarReporte(): void {
    // Lllena la tabla tconsaldosusuario con el saldo ayer.
    // En post commit llama a generar el reporte.
    this.grabar();
  }

  private generarReporte() {
    this.jasper.nombreReporteJasper = '18/contribuyente_contrato.jasper';
    this.jasper.nombreArchivo = 'PROVEEDOR CONTRATO';

    let finicioDesde = 0,
      finicioHasta = 0,
      ffinDesde = 0,
      ffinHasta = 0,
      cpersonaAdministrador = 0,
      contratoIndefinido = 2; // todos los contratos 

    if (this.todosContratos) {
      this.jasper.parametros.finicioDesde = finicioDesde;
      this.jasper.parametros.finicioHasta = finicioHasta;
      this.jasper.parametros.ffinDesde = ffinDesde;
      this.jasper.parametros.ffinHasta = ffinHasta;
      this.jasper.parametros.cpersonaAdministrador = cpersonaAdministrador;
      this.jasper.parametros.contratoIndefinido = contratoIndefinido; // todos los contratos
    } else {
      if (!this.estaVacio(this.mcampos.finicioDesde)) {
        finicioDesde = super.fechaToInteger(this.mcampos.finicioDesde)
      }
      if (!this.estaVacio(this.mcampos.finicioHasta)) {
        finicioHasta = super.fechaToInteger(this.mcampos.finicioHasta);
      }
      if (!this.estaVacio(this.mcampos.ffinDesde)) {
        ffinDesde = super.fechaToInteger(this.mcampos.ffinDesde);
      }
      if (!this.estaVacio(this.mcampos.ffinHasta)) {
        ffinHasta = super.fechaToInteger(this.mcampos.ffinHasta);
      }
      if (!this.estaVacio(this.mcampos.cpersonaadministrador)) {
        cpersonaAdministrador = this.mcampos.cpersonaadministrador;
      }
      if (!this.estaVacio(this.mcampos.contratoIndefinido)) {
        contratoIndefinido = this.mcampos.contratoIndefinido ? 1 : 0;
      } else {
        contratoIndefinido = 0;
      }
      this.jasper.parametros.finicioDesde = finicioDesde
      this.jasper.parametros.finicioHasta = finicioHasta;
      this.jasper.parametros.ffinDesde = ffinDesde;
      this.jasper.parametros.ffinHasta = ffinHasta;
      this.jasper.parametros.cpersonaAdministrador = cpersonaAdministrador;
      this.jasper.parametros.contratoIndefinido = contratoIndefinido;
    }

    // Agregar parametros
    /*  this.jasper.parametros.sucursalinicio = this.mcampos.sucinicio;
 
    this.jasper.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);
    this.jasper.parametros.particioninicio = parseInt(this.jasper.parametros.fdesde.toString().substring(0, 6), 10);
    this.jasper.parametros.particionfin = parseInt(this.jasper.parametros.fhasta.toString().substring(0, 6), 10);*/


    this.jasper.generaReporteCore();
  }



  mostrarLovFuncionario(): void {
    this.lovFuncionarios.showDialog();
  }

  fijarLovFuncionarioSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersonaadministrador = reg.registro.nombre;
      this.mfiltrosigual.cpersonaadministrador = reg.registro.cpersona;
      this.mcampos.cpersonaadministrador = reg.registro.cpersona;
      this.consultar();
    }
  }

  limpiarFiltroAdministrador() {
    delete this.mcampos.npersonaadministrador;
    delete this.mfiltrosigual.cpersonaadministrador;
    this.consultar();
  }
}
