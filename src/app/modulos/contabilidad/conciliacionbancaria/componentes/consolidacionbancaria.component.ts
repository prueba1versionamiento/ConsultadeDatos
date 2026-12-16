import { Component, OnInit, AfterViewInit, ViewChild, } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { ConsolidacionBancoDetalleComponent } from '../subcomponentes/consiliacionbancodetalle.component';
import { MovimientoBancosComponent } from '../subcomponentes/movimientobancos.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-conciliacion-bancaria',
  templateUrl: 'consolidacionbancaria.html',
  standalone: true,
  imports: [SharedModule, JasperModule, ConsolidacionBancoDetalleComponent, MovimientoBancosComponent],
})
export class ConsolidacionBancariaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(ConsolidacionBancoDetalleComponent, { static: false })
  private consolidacionBancoDetalleComponent: ConsolidacionBancoDetalleComponent;

  @ViewChild(MovimientoBancosComponent, { static: false })
  private movimientoBancosComponent: MovimientoBancosComponent;

  @ViewChild('reporteConciliacion', { static: false })
  public reporteConciliacion: JasperComponent;

  public ltipobancos: SelectItem[] = [];
  public ltipobancoscuentas: SelectItem[] = [];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public ltipofechas: SelectItem[] = [{ label: '...', value: null }];
  private lbancosAux = [];
  public maxDateValue: Date = new Date();
  public ejecucionAutomatica = false;

  //Variable opara validar si ingreso por la transaccion 520 que es consulta
  esconsulta: boolean = false;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'Abstract', 'CONCILIACIONBANCARIA', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
    let fInicio = this.integerToDate(this.fechaactualinteger);
    fInicio.setDate(fInicio.getDate() - 1);
    this.maxDateValue = fInicio;
    this.esconsulta = this.tran === 520;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // NO APLICA
  }

  actualizar() {
    // NO APLICA
  }

  eliminar() {
    // NO APLICA
  }

  cancelar() {
    // NO APLICA
  }

  public selectRegistro(registro: any) {
    // NO APLICA
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mcampos.csucurssal)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.mcampos.cbanco)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.mcampos.numerocuenta)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }
    if (!this.ejecucionAutomatica) {
      this.mostrarMensajeError('DEBE EJECUTAR PRIMERO LA CONCILIACIÓN AUTOMÁTICA');
      return;
    }

    if (this.tran === 521) {
      this.crearDtoConsultaDepositosNoIdentificados();
    } else {
      this.crearDtoConsulta();
    }

    super.consultar();
  }

  public crearDtoConsultaDepositosNoIdentificados() {
    this.fijarFiltrosConsultaDepositosNoIdentificados();
    const conciliacionbancariadetalle = this.consolidacionBancoDetalleComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.consolidacionBancoDetalleComponent.alias, conciliacionbancariadetalle);
  }

  public fijarFiltrosConsultaDepositosNoIdentificados() {
    this.consolidacionBancoDetalleComponent.mfiltros.pk_coperacionbanco = this.mcampos.numerocuenta;
    this.consolidacionBancoDetalleComponent.mfiltros.conciliacionautomatica = false;
    this.consolidacionBancoDetalleComponent.mfiltrosesp.grupoconciliacion = `is null`;
    this.consolidacionBancoDetalleComponent.mfiltros.tipo = 'C';
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    const conciliacionbancariadetalle = this.consolidacionBancoDetalleComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.consolidacionBancoDetalleComponent.alias, conciliacionbancariadetalle);

    const movimientobanco = this.movimientoBancosComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.movimientoBancosComponent.alias, movimientobanco);
  }

  public fijarFiltrosConsulta() {
    this.consolidacionBancoDetalleComponent.mfiltros.pk_coperacionbanco = this.mcampos.numerocuenta;
    this.movimientoBancosComponent.mfiltros.coperacionbanco = this.mcampos.numerocuenta;
    if (this.esconsulta) {
      this.consolidacionBancoDetalleComponent.mfiltrosesp.grupoconciliacion = 'is not null';
      this.movimientoBancosComponent.mfiltrosesp.grupoconciliacion = 'is not null';
      this.consolidacionBancoDetalleComponent.mfiltros.fconciliacion = this.mcampos.fechaconciliacion;
      this.movimientoBancosComponent.mfiltros.fconciliacion = this.mcampos.fechaconciliacion;

    } else {
      //this.consolidacionBancoDetalleComponent.mfiltros.conciliacionautomatica = false;
      this.consolidacionBancoDetalleComponent.mfiltrosesp.grupoconciliacion = `is null`;

      this.movimientoBancosComponent.mfiltros.conciliado = false;
      this.movimientoBancosComponent.mfiltrosesp.grupoconciliacion = `is null`;
    }

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.consolidacionBancoDetalleComponent.postQuery(resp);
    this.movimientoBancosComponent.postQuery(resp);
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.csucurssal)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.mcampos.cbanco)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.mcampos.numerocuenta)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.mcampos.fechaconciliacion)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    this.lmantenimiento = [];
    this.rqMantenimiento.numerocuenta = this.mcampos.numerocuenta;
    this.rqMantenimiento.cuenta = this.mcampos.ncuentacontable;
    this.rqMantenimiento.conciliacionautomatica = this.mcampos.conciliacionautomatica;
    this.rqMantenimiento.cierreconciliacion = this.mcampos.cierreconciliacion;
    this.rqMantenimiento.fechaconciliacion = this.mcampos.fechaconciliacion;

    if (!this.mcampos.conciliacionautomatica) {
      this.crearDtoMantenimiento();
    }

    if (!this.mcampos.conciliacionautomatica) {
      if (this.consolidacionBancoDetalleComponent.diferencia != this.movimientoBancosComponent.diferencia) {
        this.mostrarMensajeError('CONCILIACION MANUAL NO VALIDA');
        return;
      }
    }

    super.grabar();
  }

  public ejecutarConciliacionAutomatica() {
    this.mcampos.conciliacionautomatica = true;
    this.grabar();
  }

  public crearDtoMantenimiento() {
    super.addMantenimientoPorAlias(this.consolidacionBancoDetalleComponent.alias, this.consolidacionBancoDetalleComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.movimientoBancosComponent.alias, this.movimientoBancosComponent.getMantenimiento(1));
  }

  public postCommit(resp: any) {
    if (resp.cod === 'OK') {
      this.consolidacionBancoDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.consolidacionBancoDetalleComponent.alias));
      this.ejecucionAutomatica = true;
      this.movimientoBancosComponent.postCommit(resp, this.getDtoMantenimiento(this.movimientoBancosComponent.alias));
      setTimeout(() => {
        this.consultar();
        this.mcampos.conciliacionautomatica = false;
        this.consolidacionBancoDetalleComponent.diferencia = 0;
        this.movimientoBancosComponent.diferencia = 0;
      }, 100);
    }
  }

  consultarCatalogoFecha(): any {
    this.encerarConsultaCatalogos();
    let mfiltrosesp = {};
    if (!this.esconsulta) {
      mfiltrosesp = {
        "t.estatus": " = 'P'"
      }
    }

    const consultafechas = super.crearConsulta('TconConciliacion', 'Y', 't.pk', { "pk_coperacionbanco": this.mcampos.numerocuenta }, mfiltrosesp, null);
    consultafechas.cantidad = 50;
    this.addConsultaCatalogos('FECHAS', consultafechas, null, null, '');

    this.ejecutarConsultaCatalogos();
  }

  consultarCuentas(): any {
    this.mcampos.numerocuenta = null;
    this.ltipobancoscuentas = [];

    this.ltipobancoscuentas.push({ label: '...', value: null });
    this.lbancosAux.forEach(element => {
      if (element.pk.cbanco === this.mcampos.cbanco) {
        let label = element.pk.numerocuenta;
        let numerocuenta = element.pk.numerocuenta;

        this.ltipobancoscuentas.push({ value: numerocuenta, label: label });
      }

    });

  }

  consultarCatalogBancos(): any {
    this.lbancosAux = [];
    this.ltipobancos = [];
    this.ltipobancoscuentas = [];

    this.mcampos.numerocuenta = null;
    this.mcampos.cbanco = null;
    this.encerarConsultaCatalogos();

    const consultacuentabanco = super.crearConsulta('TcajBancoCuentas', 'Y', 't.pk', { "csucursal": this.mcampos.csucurssal }, { "pk_cbanco": `in (select i.pk from TcajBanco i where i.esbanco = 1)` }, null);
    consultacuentabanco.addSubquery('TcajBanco', 'nombre', 'mnombre', 'i.pk = t.pk.cbanco');
    consultacuentabanco.cantidad = 100;
    this.addConsultaCatalogos('BANCOS', consultacuentabanco, null, null, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  obtenercuentacontable() {
    this.mcampos.ncuentacontable = this.lbancosAux.find(element => element.pk.numerocuenta == this.mcampos.numerocuenta).codigocontable;
    this.consultarCatalogoFecha();

  }


  postQueryCatalogos(resp) {
    const listaCuenta = resp.BANCOS;
    if (listaCuenta) {
      this.lbancosAux = listaCuenta;
      let uniqueValues = new Set();
      this.ltipobancos = [];

      this.ltipobancos.push({ label: '...', value: null });
      listaCuenta.forEach(element => {
        let nombreBanco = element.mdatos.mnombre;
        let cbanco = element.pk.cbanco;

        if (!uniqueValues.has(cbanco)) {
          uniqueValues.add(cbanco);
          this.ltipobancos.push({ value: cbanco, label: nombreBanco });
        }
      });

    }

    const listaFechas = resp.FECHAS;
    if (listaFechas) {
      this.ltipofechas = [{ label: '...', value: null }];
      listaFechas.forEach(element => {
        this.ltipofechas.push({ value: element.pk.fecha, label: element.pk.fecha });
      });
    }
  }

  consultarConciliaciones() {
    if (this.esconsulta) {
      this.ejecucionAutomatica = this.tran === 520;

      if (this.estaVacio(this.mcampos.fechaconciliacion)) {
        this.mostrarMensajeError('FECHA REQUERIDA');
        return;
      }

    }

    this.consultar();

  }

  consultarConciliacionesDepositosNoIdentificados() {
    if (this.tran === 521) {
      this.ejecucionAutomatica = this.tran === 521;

      if (this.estaVacio(this.mcampos.fechaconciliacion)) {
        this.mostrarMensajeError('FECHA REQUERIDA');
        return;
      }
    }
    this.consultar();
  }

  descargarReporteConciliacion() {

    if (this.estaVacio(this.mcampos.csucurssal)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.mcampos.cbanco)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.mcampos.numerocuenta)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.mcampos.fechaconciliacion)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    this.reporteConciliacion.nombreReporteJasper = '10/conciliacion.jasper';

    this.reporteConciliacion.encerar();
    this.reporteConciliacion.nombreArchivo = 'CONCILIACION_' + this.mcampos.numerocuenta;
    // Agregar parametros
    this.reporteConciliacion.parametros.csucursalb = this.mcampos.csucurssal;
    const nsucursal = this.lsucursales.find(r => r.value === this.mcampos.csucurssal);
    this.reporteConciliacion.parametros.nsucursalb = nsucursal?.label;
    this.reporteConciliacion.parametros.coperacionbanco = this.mcampos.numerocuenta;
    this.reporteConciliacion.parametros.fechadcontable = this.mcampos.fechaconciliacion;
    this.reporteConciliacion.parametros.tituloreporte = '';
    this.reporteConciliacion.generaReporteCore();

  }

  cerrarConciliacion() {
    if (!this.ejecucionAutomatica) {
      this.mostrarMensajeError('DEBE EJECUTAR PRIMERO LA CONCILIACIÓN AUTOMÁTICA');
      return;
    }

    this.mcampos.cierreconciliacion = true;
    this.grabar();
  }

  registroDepositoNoIdentificado() {
    //cargar datos en el rqmantenimiento en los mcampos y validaciones
    //this.mcampos.

    if (this.estaVacio(this.mcampos.csucurssal)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.mcampos.cbanco)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.mcampos.numerocuenta)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }

    if (this.estaVacio(this.mcampos.fechaconciliacion)) {
      this.mostrarMensajeError('CAMPOS REQUERIDOS');
      return;
    }
    this.lmantenimiento = [];
    this.rqMantenimiento.numerocuenta = this.mcampos.numerocuenta;
    this.rqMantenimiento.cuenta = this.mcampos.ncuentacontable;
    this.rqMantenimiento.conciliacionautomatica = this.mcampos.conciliacionautomatica;
    this.rqMantenimiento.cierreconciliacion = this.mcampos.cierreconciliacion;
    this.rqMantenimiento.fechaconciliacion = this.mcampos.fechaconciliacion;
    super.grabar();

  }


}
