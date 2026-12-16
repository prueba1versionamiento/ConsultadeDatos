import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovPaisesComponent } from '../../../../../../generales/lov/paises/componentes/lov.paises.component';

@Component({
  selector: 'app-muebles-enseres',
  templateUrl: '_mueblesenseres.html',
  standalone: true,
  imports: [SharedModule, LovPaisesComponent]
})
export class MueblesEnseresComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPaisesComponent, { static: false })
  lovPaisesComponent: LovPaisesComponent;


  public totaleMuebles: number;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuMueblesEnseres', 'MUEBLESENSERES', false);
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
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    super.actualizar();
    this.obtenerCalculo();
  }

  eliminar() {
    super.eliminar();
    this.obtenerCalculo();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  consultar() {
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk =t.cpais');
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

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.obtenerCalculo();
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


  public obtenerCalculo() {
    let suma = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];

        if (item !== undefined && !isNaN(item.avaluo)) {
          suma += parseFloat(item.avaluo);
        }
      }
    }
    this.totaleMuebles = suma;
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
