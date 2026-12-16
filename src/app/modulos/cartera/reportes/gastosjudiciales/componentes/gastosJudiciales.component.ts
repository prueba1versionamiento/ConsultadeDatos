import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-gastos-judiciales',
  templateUrl: 'gastosJudiciales.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class GastosJudicialesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'GASTOSJUDICIALES', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() { }
  crearNuevo() { }
  actualizar() { }
  eliminar() { }
  cancelar() { }

  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'RANGOS-CONTABILIDAD';
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    console.log('postQuery');
    console.log(resp);
    this.mcampos.resp = resp;
    this.mcampos.sucinicio = resp.sucinicio;
    this.mcampos.sucfin = resp.sucfin;
    this.mcampos.ageinicio = resp.ageinicio;
    this.mcampos.agefin = resp.agefin;
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void { }

  // Valida si la sucursal inicio y sucursal fin son iguales.
  public isMismaSucursal(): boolean {
    if (this.mcampos.sucinicio === this.mcampos.sucfin) {
      return true;
    }
    return false;
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;
    componente.consultar();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consSuc = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consSuc.cantidad = 30;
    this.addConsultaCatalogos('SUCURSAL', consSuc, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  descargarReporte(): void {
    this.jasper.nombreReporteJasper = '7/gastosjudiciales.jasper';
    this.jasper.nombreArchivo = 'GASTOS-JUDICIALES';

    // Agregar parametros
    this.jasper.parametros.csucursalcred = this.mfiltros.csucursal;
    this.jasper.parametros.finicio = super.fechaToInteger(this.mcampos.finicio);
    this.jasper.parametros.ffin = super.fechaToInteger(this.mcampos.ffin);

    this.jasper.generaReporteCore();
  }

}
