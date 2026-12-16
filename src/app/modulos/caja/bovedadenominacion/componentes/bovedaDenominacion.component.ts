import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Output, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-boveda-denominacion',
  templateUrl: 'bovedaDenominacion.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class BovedaDenominacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lmoneda: SelectItem[] = [{ label: '...', value: null }];

  public lboveda: SelectItem[] = [];

  public nsucursal: string;
  public nagencia: any;
  public totalN: number;
  public espromeringreso = true;
  public ncargoperativo: string;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('tbldenomina', { static: false }) tbldenomina: ElementRef;

  @ViewChild('ingdenoboveda', { static: false })
  public jasper: JasperComponent;

  @Output() eventoCliente = new EventEmitter();

  constructor(router: Router, appService: AppService) {
    // la tabla TcajBovedaDenominacion, se crea al crear la boveda por sucursal en la transaccion 4-100
    super(router, appService, 'TcajBovedaDenominacion', 'BOVEDADENOMINACION', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
    this.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    const filtro = 'BOV-' + this.appService.dtoServicios.mradicacion.csucursal + '-' + this.appService.dtoServicios.mradicacion.cagencia + '-USD' + '-' + this.appService.dtoServicios.mradicacion['cvent'];
    this.mfiltros.pk_cboveda = filtro;
  }

  crearNuevo() {// primero crea un registro
  }


  actualizar() { // Cuando doy confirmar se ejecuta
  }

  eliminar() {
  }

  cancelar() {
    super.cancelar();
  }


  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cboveda, t.pk.cdenominacion', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 20;
    consulta.addSubquery('TgenMoneda', 'nombre', 'nombreMoneda', 'i.pk = t.pk.cmoneda');
    consulta.addSubqueryPorSentencia('select td.nombre from TcajTipoDenominacion td, TcajDenominacion d where td.pk = d.ctipodenominacion and d.pk.cdenominacion = t.pk.cdenominacion', 'ndenominacion');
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

    if (resp.cod == 'OK' && resp.nombreCargo != undefined && resp.nombreCargo.mdatos != undefined && resp.nombreCargo.mdatos.ncargo != undefined) {
      this.ncargoperativo = resp.nombreCargo.mdatos.ncargo;
    }

    this.total();
    if (this.totalN > 0) {
      this.espromeringreso = false;
    }
    try {
      setTimeout(() => {
        this.tbldenomina['el'].nativeElement.getElementsByTagName('input')[0].focus();
      }, 100);
    } catch (err) {
    }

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



  subTotal(reg: any) {
    let tmpTotal = reg.valordenominacion * Number(reg.cantidad);
    tmpTotal = parseFloat(tmpTotal.toFixed(2));
    reg.total = tmpTotal;
    this.total();
  }

  total() {
    this.totalN = 0;
    for (const registro of this.lregistros) {
      this.totalN += registro.total;
    }
    this.totalN = parseFloat(this.totalN.toFixed(2));
  }

  public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = false, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.mfiltros.pk_cmoneda = pLista[0].value;
    componentehijo.consultar();
  }



  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();
    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmoneda, this.llenarMonedas, 'pk', this.componentehijo, false);

    let csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    let cagencia = this.appService.dtoServicios.mradicacion.cagencia;

    const consultaTcajBoveda = super.crearConsulta('TcajBoveda', 'Y', 't.pk', {}, {}, { csucursal: csucursal, cagencia: cagencia });
    consultaTcajBoveda.addSubquery('TgenVentanillaExtension', 'nombre', 'nventanilla', 'i.pk.cagencia = t.cagencia and i.pk.csucursal=t.csucursal and i.pk.cventanillaextension = t.cventanillaextension');
    this.addConsultaCatalogos('BOVEDA', consultaTcajBoveda, null, null);

    this.ejecutarConsultaCatalogos();

    const consultarCargo = super.crearConsulta("TthuEmpleadoCargo ", 'N', '', null, { "t.activo =": 1, "t.pk.cpersona =": this.appService.dtoServicios.mradicacion['cp'] }, null);
    consultarCargo.addSubquery('TgenCargo', 'nombre', 'ncargo', 'i.pk.ccargo = t.ccargo and i.pk.carea = t.carea');
    consultarCargo.cantidad = 1;
    this.addConsultaPorAlias("nombreCargo", consultarCargo);
  }

  postQueryCatalogos(resp) {
    this.lboveda = [];

    if (!this.estaVacio(resp.BOVEDA)) {
      for (const item of resp.BOVEDA) {
        this.lboveda.push({ label: item.mdatos.nventanilla, value: item.pk.cboveda });
      }
    }
  }

  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '4/ingresodenominacionxboveda.jasper';
    this.jasper.nombreArchivo = 'Denominación por bóveda';

    // Agregar parametros
    this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
    this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
    this.jasper.parametros.nusuario = this.appService.dtoServicios.mradicacion['np'];
    this.jasper.parametros.nombrecajero = this.appService.dtoServicios.mradicacion['np'];
    this.jasper.parametros.ncargoperativo = this.ncargoperativo;
    this.jasper.parametros.nombrerol = this.appService.nrol;

    this.jasper.parametros.cventanilla = Number(this.mfiltros.pk_cboveda.split("-").pop());

    this.jasper.generaReporteCore();
  }

}
