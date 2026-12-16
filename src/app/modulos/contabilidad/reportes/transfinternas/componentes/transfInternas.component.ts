import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
@Component({
  selector: 'app-transf-internas',
  templateUrl: 'transfInternas.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class TransfInternasComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('jaspersaldos', { static: false })
  public jaspersaldos: JasperComponent;

  @ViewChild('jaspermovimientos', { static: false })
  public jaspermovimientos: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: any = [];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public automaticos = true;
  public manuales = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'TRANSINTERNAS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
    this.mcampos.cclase = '1';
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
  }

  public postCommit(resp: any) {
  }

  public descargarReporte(): void {
    this.jaspersaldos.nombreReporteJasper = '10/transferencias_internas.jasper';
    this.jaspersaldos.nombreArchivo = 'TRANSFERENCIAS_INTERNAS';
    // Agregar parametros
    this.jaspersaldos.parametros.fconsulta = this.fechaToInteger(this.mcampos.fconsulta);

    this.jaspersaldos.generaReporteCore();
  }

  public descargarMovimientos(): void {
    if (this.estaVacio(this.mcampos.csucursalregistro)) {
      this.mostrarMensajeError('SUCURSAL DE REGISTRO REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mcampos.csucursaltransf)) {
      this.mostrarMensajeError('SUCURSAL DE AFECTACIÓN REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mcampos.fdesde)) {
      this.mostrarMensajeError('FECHA DESDE LA CUAL SE OBTIENE LOS MOVIMIENTOS REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mcampos.fhasta)) {
      this.mostrarMensajeError('FECHA HASTA LA CUAL SE OBTIENE LOS MOVIMIENTOS REQUERIDA');
      return;
    }
    this.jaspermovimientos.nombreReporteJasper = '10/movimientos_transfer_internas.jasper';
    this.jaspermovimientos.nombreArchivo = 'MOVIMIENTOS_TRANSFERENCIAS_INTERNAS';

    // Agregar parametros
    this.jaspermovimientos.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
    this.jaspermovimientos.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);
    this.jaspermovimientos.parametros.particioninicio = parseInt(this.jaspermovimientos.parametros.fdesde.toString().substring(0, 6), 10);
    this.jaspermovimientos.parametros.particionfin = parseInt(this.jaspermovimientos.parametros.fhasta.toString().substring(0, 6), 10);
    this.jaspermovimientos.parametros.csucursalregistro = this.mcampos.csucursalregistro;
    this.jaspermovimientos.parametros.csucursaltransf = this.mcampos.csucursaltransf;
    this.jaspermovimientos.parametros.cclase = this.mcampos.cclase;
    this.jaspermovimientos.parametros.automaticos = this.automaticos ? 1 : 0;
    this.jaspermovimientos.parametros.manuales = this.manuales ? 1 : 0;
    this.jaspermovimientos.generaReporteCore(10, 509);
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;
    componente.consultar();
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
  }

}
