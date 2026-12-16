import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovNominaComponent } from '../../../lov/nomina/componentes/lov.nomina.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-mov-contables-thu',
  templateUrl: 'consnomina.html',
  standalone: true,
  imports: [SharedModule, LovNominaComponent],
})
export class ConsNominaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('lovnomina', { static: false })
  private lovNomina: LovNominaComponent;

  public ltiponomina: SelectItem[] = [{ label: '...', value: null }];

  public lmes: SelectItem[] = [{ label: '...', value: null }];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public sucursalTodos = false;

  constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
    super(router, appService, 'TthuRolPagos', 'NOMINAGENERAL', true, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.consultarCatalogos();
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
    if (this.estaVacio(this.mcampos.anionomina)) {
      super.mostrarMensajeError('AÑO DE LA NOMINA REQUERIDO');
      return;
    }

    this.rqConsulta.CODIGOCONSULTA = 'NOMINAGENERAL';
    this.rqConsulta.anionomina = this.mcampos.anionomina;
    this.rqConsulta.mesnomina = this.mcampos.mesnomina;
    this.rqConsulta.ctiponomina = this.mcampos.ctiponomina;

    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.setCantidad(15);
    this.addConsulta(consulta);
    return consulta;
  }


  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  habilitarEdicion() {
    return super.habilitarEdicion();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    super.grabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return true;
  }

  public postCommit(resp: any) {
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaMes = super.crearConsulta('TthuMes', 'Y', 't.pk', {}, {});
    consultaMes.cantidad = 20;
    this.addConsultaCatalogos('MES', consultaMes, this.lmes, super.llenaListaCatalogo, 'pk');

    const consultaTipoNomina = super.crearConsulta('TthuTipoNomina', 'Y', 't.nombre', {}, {});
    consultaTipoNomina.cantidad = 20;
    this.addConsultaCatalogos('TIPONOMINA', consultaTipoNomina, this.ltiponomina, super.llenaListaCatalogo, 'pk');

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  mostrarLovNomina(): void {
    // this.lovNomina.mfiltrosigual.cerrada = true;
    // this.lovNomina.mfiltrosigual.pagada = true;
    this.lovNomina.consultar();
    this.lovNomina.showDialog();
  }

  fijarLovNominaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.anionomina = reg.registro.pk.anio;
      this.mcampos.mesnomina = reg.registro.pk.cmes;
      this.mcampos.ctiponomina = reg.registro.pk.ctiponomina;
      this.mcampos.cerrada = reg.registro.cerrada;
      this.mcampos.pagada = reg.registro.pagada;
      this.mcampos.descripcion = reg.registro.descripcion;
      this.mcampos.nmes = reg.registro.mdatos.nmes;
    }
  }
}