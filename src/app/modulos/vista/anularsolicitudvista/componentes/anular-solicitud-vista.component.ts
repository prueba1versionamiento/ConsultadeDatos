import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-vista-anularsolicitud',
  templateUrl: 'anular-solicitud-vista.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class AnularSolicitudVistaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  displayAnulaSol: boolean = false;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'listasolicitudes', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.rqConsulta.grabarlog = '0';
  }

  ngAfterViewInit() {

  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  actualizar() {
    super.actualizar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTASOLICITUDESVISTADPFS';
    this.rqConsulta.cpersona = this.mcampos.cpersona;
    super.consultar();

  }


  validaFiltrosConsulta(): boolean {
    return this.mcampos.cpersona ? true : false;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    if (resp.cod === 'OK') {
      if (this.estaVacio(resp.listasolicitudes) && this.grabo) {
        this.mostrarMensajeWarn("NO EXISTE SOLICITUDES INGRESADAS PARA LA PERSONA");
      }
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.rqMantenimiento.cpersona = this.mcampos.cpersona;
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar({ multiplecommit: false, baseurl: environment.ZIMA_TRAMITES_API });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);

    let listaVista = [];
    let listaPlazo = [];
    for (let index = 0; index < this.lregistros.length; index++) {
      const registro = JSON.stringify(this.lregistros[index]);
      const registroOriginay = JSON.stringify(this.lregistrosOriginales[index]);
      if (registro !== registroOriginay) {//verifico si hay cambios
        switch (this.lregistros[index].cmodulo) {
          case 5:
            listaVista.push(this.lregistros[index]);
            break;
          case 6:
            listaPlazo.push(this.lregistros[index]);
            break;

          default:
            break;
        }
      }
    }

    this.rqMantenimiento.listaPlazo = listaPlazo;
    this.rqMantenimiento.listaVista = listaVista;
    //super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    if (resp.cod == 'OK') {
      this.consultar();
      super.postCommitEntityBean(resp);
      this.mostrarMensajeSuccess("TRANSACCIÓN FINALIZADA CORRECTAMENTE")
    }
  }

  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.consultar();
    }
  }
}
