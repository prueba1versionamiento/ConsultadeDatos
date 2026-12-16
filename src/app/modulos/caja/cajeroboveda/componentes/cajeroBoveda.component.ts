import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-cajero-boveda',
  templateUrl: 'cajeroBoveda.html',
  standalone: true,
  imports: [SharedModule],
})
export class CajeroBovedaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  @ViewChild('tbldenomina', { static: false }) tbldenomina: ElementRef;

  public lmonedas: SelectItem[] = [{ label: '...', value: null }];

  totalN: number;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TcajTransferenciaDenomina', 'LTRANSFDENOMINACION', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
    super.crearNuevo();
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
    // this.registro.optlock = 0;
  }

  actualizar() { // Cuando doy confirmar se ejecuta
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
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'DENOMINA-TRANS-CAJERO';
    this.rqConsulta.mdatos.cmoneda = this.mfiltros.cmoneda;
    this.rqConsulta.mdatos.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    super.consultar();
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    setTimeout(() => {
      this.tbldenomina['el'].nativeElement.getElementsByTagName('input')[0].focus();
    }, 100);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.cmoneda = this.mfiltros.cmoneda;
    this.rqMantenimiento.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;

    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar({ multiplecommit: false });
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
    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmonedas, this.llenarMonedas, 'pk', this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }

  public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.mfiltros.cmoneda = pLista[0].value;
    componentehijo.consultar();
  }

  subTotal(reg: any) {
    reg.esnuevo = true;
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

}
