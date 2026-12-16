import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Output, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-mantenimiento-denominacion',
  templateUrl: 'mantenimientoDenominacion.html',
  standalone: true,
  imports: [SharedModule]
})
export class MantenimientoDenominacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lmoneda: SelectItem[] = [{ label: '...', value: null }];

  public nsucursal: string;
  public nagencia: any;
  public totalN: number;
  public totalOriginal: number;


  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  @ViewChild('tbldenomina', { static: false }) tbldenomina: ElementRef;

  @Output() eventoCliente = new EventEmitter();

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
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
  }

  crearNuevo() {// primero crea un registro
  }

  cbovedaParaFiltro(): string {
    const filtro = 'BOV-' + this.appService.dtoServicios.mradicacion.csucursal + '-' + this.appService.dtoServicios.mradicacion.cagencia + '-USD';
    return filtro;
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
    consulta.addFiltro('pk.cboveda', this.cbovedaParaFiltro());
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
    this.total();
    this.totalOriginal = this.totalN;
    setTimeout(() => {
      this.tbldenomina['el'].nativeElement.getElementsByTagName('input')[0].focus();
    }, 100);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.totalOriginal !== this.totalN) {
      this.mostrarMensajeError('EN MANTENIMIENTO DE DENOMINACIONES NO PUEDE CAMBIAR EL MONTO DEL EFECTIVO, UNICAMENTE SE PERMITE CAMBIAR LAS DENOMINACIONES');
      return;
    }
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
    this.ejecutarConsultaCatalogos();
  }

}
