import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-personas-relacionadas-plazo',
  templateUrl: '_personasRelacionadasPlazo.html',
  standalone: true,
  imports: [SharedModule],
})
export class PersonasRelacionadasPlazoComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lbeneficiarios = [];
  public lcotitulares = [];

  private beneficiarioEndoso = 'BENEFICIARIO DEL ENDOSO';


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaOperacionPersona', 'TPLAOPERACIONPERSONA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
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
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ccompania', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TplaRelacionPersona', 'nombre', 'nrelacion', 'i.pk = t.crelacion');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk.cpersona');
    consulta.addSubquery('TplaOperacion', 'fcesion', 'nfcesion', 'i.pk = t.pk.coperacion');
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
    resp.TPLAOPERACIONPERSONA;
    // Retorna lregistros en TPLAOPERACIONPERSONA
    this.fijarListaPersonasRelacion(resp.TPLAOPERACIONPERSONA);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  fijarListaPersonasRelacion(lregistros: any) {
    this.lbeneficiarios = [];
    this.lcotitulares = [];
    for (const i in lregistros) {
      if (lregistros.hasOwnProperty(i)) {
        const reg: any = lregistros[i];
        if (reg.crelacion === 1) {
          this.lbeneficiarios.push(reg);
        }
        if (reg.crelacion === 2) {
          this.lcotitulares.push(reg);
        }
      }
    }
  }


}
