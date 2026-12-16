import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPaisesComponent } from '../../../../../../generales/lov/paises/componentes/lov.paises.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-vehiculos',
  templateUrl: '_vehiculos.html',
  standalone: true,
  imports: [SharedModule, LovPaisesComponent],
})
export class VehiculosComponent extends BaseComponent implements OnInit, AfterViewInit {

  public ltipovehiculo: SelectItem[] = [{ label: '...', value: null }];

  public totalevehiculos: number;


  @ViewChild(LovPaisesComponent, { static: false })
  lovPaisesComponent: LovPaisesComponent;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuVehiculosEmpleado', 'VEHICULOS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.tipovehiculoccatalogo = 604;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.mdatos.mtipovehiculocdetalle = "";
  }

  actualizar() {
    this.registro.fadquisicion = this.fechaToInteger(this.registro.mdatos.fadquisicion);
    super.actualizar();
    this.obtenerCalculoActualizarCampos();
  }

  eliminar() {
    super.eliminar();
    this.obtenerCalculoActualizarCampos();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    //    this.crearDtoConsulta();
    //    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'mtipovehiculocdetalle', 'i.pk.ccatalogo = t.tipovehiculoccatalogo and i.pk.cdetalle = t.tipovehiculocdetalle');
    consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk = t.cpais')
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.obtenerCalculoActualizarCampos();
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

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  public actualizarRegistro(event: any, reg: any) {
    this.registro.mdatos.mtipovehiculocdetalle = this.ltipovehiculo.find(src => src.value == event.value).label;
  }


  public obtenerCalculoActualizarCampos() {

    let suma = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];

        if (item !== undefined && !this.estaVacio(item.fadquisicion)) {
          item.mdatos.fadquisicion = this.integerToDate(item.fadquisicion);
        }

        if (item !== undefined && !isNaN(item.valorestimado)) {
          suma += parseFloat(item.valorestimado);
        }
      }
    }


    this.totalevehiculos = suma;
  }

  mostrarLovPais() {
    this.lovPaisesComponent.consultar();
    this.lovPaisesComponent.showDialog();
  }


  fijarLovPais(data: any) {
    this.registro.cpais = data.registro.pk;
    this.registro.mdatos.npais = data.registro.nombre;
  }

}
