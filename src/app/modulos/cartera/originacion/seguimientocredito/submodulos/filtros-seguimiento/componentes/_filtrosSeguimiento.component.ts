import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovAgenciasComponent } from '@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Radicacion } from '@cima/libreria/servicios/cima-lib-dto.servicios';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-filtros-seguimiento',
  templateUrl: '_filtrosSeguimiento.html',
  standalone: true,
  imports: [SharedModule, LovAgenciasComponent, LovPersonasComponent]
})
export class FiltrosSeguimientoComponent extends BaseComponent implements OnInit {

  @ViewChild(LovAgenciasComponent, { static: true })
  public lovAgencias: LovAgenciasComponent;

  @ViewChild('lovpersona', { static: false })
  private lovPersonas: LovPersonasComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'FILTROSEGUIMIENTO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.router);
    this.agenciaSucursalIncial();
  }
  agenciaSucursalIncial() {
    //PARA LA TRANSACCION 1015 JEFE DE AGENCIA PERMITA CONSULTAR TODAS LAS AGENCIAS DESDE EL PRINCIPIO
    if (this.tran != 1015) {
      this.mcampos.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.mcampos.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
      this.mcampos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    }
  }

  public mostrarLovAgencias(): void {
    this.lovAgencias.showDialog();
  }

  public fijarLovAgenciasSelected(reg: any): void {
    if (reg.registro !== undefined && reg.registro.pk.csucursal != this.mcampos.csucursal) {
      this.mcampos.csucursal = reg.registro.pk.csucursal;
      this.mcampos.cagencia = reg.registro.pk.cagencia;
      this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;
    }
  }

  public setLovAgencia(mradicacion: Radicacion) {
    this.mcampos.cagencia = mradicacion.cagencia;
    this.mcampos.csucursal = mradicacion.csucursal;
    this.mcampos.nsucursal = mradicacion.nsucursal;
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
    }
  }

}
