import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-operacion-vehiculo',
  template: ``,
  standalone: true,
  imports: [SharedModule]
})
export class OperacionVehiculoComponent extends BaseComponent implements OnInit, AfterViewInit {

  public ltipovehiculo: SelectItem[] = [{ label: '...', value: null }];
  public ltipovehiculototal: any[] = [];

  public lvehiculosmarcas: SelectItem[] = [{ label: '...', value: null }];
  public lvehiculomodelos: SelectItem[] = [{ label: '...', value: null }];
  public lusovehiculo: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgarOperacionVehiculo', 'TGAROPERACIONVEHICULO', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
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
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {

  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    // consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ncatalogo', 'i.pk.ccatalogo = t.valorccatalogo and i.pk.cdetalle = t.valorcdetalle');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {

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

  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaVehiculosMarca = super.crearConsulta("TgarVehiculosModelo", "Y", "t.nombre", { cmarca: this.registro.cmarca }, null);
    consultaVehiculosMarca.cantidad = 100;
    this.addConsultaCatalogos("TGARVEHICULOSMARCA", consultaVehiculosMarca, this.lvehiculomodelos, super.llenaListaCatalogo, "pk");

    this.ejecutarConsultaCatalogos();
  }

  consultarMarca() {
    this.consultarCatalogos();
  }

  validacionVehiculo(registro: any, ltiposbien: any[]) {
    const { ctipogarantia, ctipobien } = registro;
    const [reg] = ltiposbien.filter(o => (o.pk.ctipogarantia == ctipogarantia && o.pk.ctipobien == ctipobien));

    this.mcampos.esvehiculo = this.estaVacio(reg) ? false : reg.esvehiculo;
    if (this.mcampos.esvehiculo) {
      this.camposVehiculo(ctipogarantia, ctipobien);
    } else {
      this.limpiarCampos();
    }
  }

  camposVehiculo(ctipogarantia, ctipobien) {
    this.registro.ctipogarantia = ctipogarantia;
    this.registro.ctipobien = ctipobien;
  }

  limpiarCampos() {
    this.registro.ctipogarantia = null;
    this.registro.ctipobien = null;
  }
}
