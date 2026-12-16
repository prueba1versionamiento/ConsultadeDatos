import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';


@Component({
  selector: 'app-balance-detallado-sucursal',
  templateUrl: 'balanceDetalladoSucursal.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class BalanceDetalladoSucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  public esfinanio = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'BALANCEGENERAL', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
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

  consultar() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {
  }

  grabar(): void {
    //
  }

  public postCommit(resp: any) {
    this.limpiarMensajes();
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaNivel = super.crearConsulta('TconNivel', 'Y', 't.nombre', {}, {});
    consultaNivel.cantidad = 50;
    this.addConsultaCatalogos('NIVEL', consultaNivel, this.lnivel, this.llenarNivel, null, this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }

  public llenarNivel(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.llenaListaCatalogo(pLista, pListaResp, 'pk.cnivel', false, componente);
    componente.mcampos.cnivel = 1;
  }

  public cambiarfecha() {
    const f = this.mcampos.fcontable;
    const dia = f.getDate();
    const mes = f.getMonth() + 1;
    const fecha: string = '' + dia + mes;
    if (fecha === '3112') {
      this.esfinanio = true;
      return;
    }
    this.esfinanio = false;
  }

  private descargarReporte() {
    this.lmantenimiento = [];
    this.jasper.rqMantenimiento.fejecucion = super.fechaToInteger(this.mcampos.fcontable);
    this.jasper.rqMantenimiento.eliminarOrdenContingentePorContra = true;
    this.jasper.rqMantenimiento.cnivel = this.mcampos.cnivel;

    if (this.esfinanio) {
      this.jasper.rqMantenimiento.saldoCierreEjercicio = true;
      this.jasper.rqMantenimiento.incluirUtilidadPerdida = true;
    } else {
      this.jasper.rqMantenimiento.saldoCierreEjercicio = false;
      this.jasper.rqMantenimiento.incluirUtilidadPerdida = false;
    }

    let nombre = 'BALANCE-GENERAL-INTERNO';
    this.jasper.nombreArchivo = nombre + '-' + super.fechaToInteger(this.mcampos.fcontable).toString();

    // Agregar parametros
    this.jasper.parametros.esdinamico = true;
    this.jasper.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    this.jasper.generaReporteCore(this.mod, this.tran);
  }
}
